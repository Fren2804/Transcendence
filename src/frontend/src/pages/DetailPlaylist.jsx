// src/pages/DetailPlaylist.jsx
import React, { useEffect, useState, useContext } from "react";
import ButtonPlay from "../components/ButtonMusic/ButtonPlay";
import TrackList from "../components/TrackList/TrackList";
import PlaylistHeader from "../components/PlaylistHeader/PlaylistHeader.jsx";
import OrbitImages from "../components/ReactBits/Orbit.jsx";
import { useParams, useLocation } from "react-router-dom";
import {
  getPlaylistSongs,
  DeleteSongInPlaylistById,
} from "@/services/playlistsSongs";
import { useAuth } from "@/context/AuthContext";
import { FavoritesContext } from "@/context/FavoritesContext";
import likedTracksLogo from "@/assets/images/playlists/likedtrackslogo.png";
import { MODE_PLAYLIST } from '@/context/music.constants';
import { useTranslation } from 'react-i18next';

export default function DetailPlaylist() {
  const { t } = useTranslation();
  const { playlistId } = useParams();
  const { state } = useLocation();
  const playlist = state?.playlist || {};
  const { favoritePlaylistId } = useAuth();
  const isFavoritePage = String(playlistId) === String(favoritePlaylistId);

  const {
    favoriteIds,
    favoriteSongsCount,
    fetchFavoriteCount,
    decrementFavoriteCount,
    removeFavorite,
  } = useContext(FavoritesContext) || {};

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingApi, setRemovingApi] = useState(false);
  const [error, setError] = useState(null);
  const [localSoundCount, setLocalSoundCount] = useState(0);

  const [selectedTrack, setSelectedTrack] = useState(null);
  const [removingTrack, setRemovingTrack] = useState(null);

  // Récupère les chansons de la playlist et met à jour le compteur local
  async function fetchSongs() {
    try {
      setLoading(true);
      setError(null);

      const data = await getPlaylistSongs(playlistId, 1, 50);
      const tracks = data?.data || [];
      const total = Number(data?.meta?.total ?? tracks.length ?? 0);

      setSongs(tracks);
      setLocalSoundCount(total);
    } catch (err) {
      console.error("Error fetching playlist songs:", err);
      setError("Failed to load songs");
      setSongs([]);
      setLocalSoundCount(0);
    } finally {
      setLoading(false);
    }
  }

  // Au montage : fetch des chansons et, si page favoris, fetch du compteur global via le contexte
  useEffect(() => {
    fetchSongs();
  }, [playlistId]);

  useEffect(() => {
    if (!isFavoritePage || !favoritePlaylistId) {
      return;
    }

    fetchSongs();
    if (isFavoritePage && favoritePlaylistId) {
      // fetchFavoriteCount récupère meta.total sans télécharger toute la liste
      fetchFavoriteCount(favoritePlaylistId).catch(err => {
        console.error("fetchFavoriteCount failed", err);
      });
    }
  }, [isFavoritePage, favoritePlaylistId, fetchFavoriteCount, favoriteIds?.size]);

  // Suppression d'une chanson (optimiste + sync serveur)
  async function handleRemoveSong(track) {
    try {
      setRemovingApi(true);
      const songId = track?.song?.id ?? track?.id;
      if (!songId) throw new Error('Missing song id to remove');

      setRemovingTrack(songId);

      // Optimistic UI: retirer localement
      setSongs(prev => prev.filter(t => (t?.song?.id ?? t?.id) !== songId));
      setLocalSoundCount(prev => Math.max(0, Number(prev ?? 0) - 1));

      // Appel API
      const result = await DeleteSongInPlaylistById(playlistId, songId);

      // Si on est sur la page favoris, mettre à jour le compteur global dans le contexte
      if (isFavoritePage) {
        if (typeof removeFavorite === 'function') {
          removeFavorite(songId);
        }
        if (typeof decrementFavoriteCount === 'function') {
          decrementFavoriteCount();
        }
      }

      // Re-synchroniser la liste depuis le serveur pour s'assurer de l'état réel
      await fetchSongs();
    } catch (err) {
      console.error("Error removing song:", err);
      // rollback minimal : refetch pour restaurer l'état serveur
      await fetchSongs();
      if (isFavoritePage && favoritePlaylistId) {
        await fetchFavoriteCount(favoritePlaylistId);
      }
    } finally {
      setRemovingApi(false);
      setRemovingTrack(null);
    }
  }

  const tracks = songs || [];
  const albumImages = tracks
    .slice(0, 10)
    .map((t) => t.song?.coverUrl)
    .filter(Boolean);

  // Choisir la source du compteur : contexte pour favoris, sinon local
  const songsCountToShow = isFavoritePage ? Number(favoriteSongsCount ?? localSoundCount) : Number(localSoundCount);
  return (
    <div>
      <PlaylistHeader
        songsCount={songsCountToShow}
        playlistImg={isFavoritePage ? likedTracksLogo : (playlist.coverUrl ?? playlist.coverKey)}
        title={isFavoritePage ? "Liked Tracks" : playlist.title}
        subtitle={t("playlist.detailPage.title")}
        action={
          tracks.length > 0 ? (
            <ButtonPlay
              track={tracks[0].song}
              variant={MODE_PLAYLIST}
              playlistTracks={tracks}
              playlistIndex={0}
              size={30}
              className="playlist-header-play"
            />
          ) : null
        }
      />

      <TrackList
        tracks={tracks}
        selectedTrack={selectedTrack}
        removingTrack={removingTrack}
        setSelectedTrack={setSelectedTrack}
        setRemovingTrack={setRemovingTrack}
        onRemoveAsync={handleRemoveSong}
        removingApi={removingApi}
        isFavoritePage={isFavoritePage}
      />

      {tracks.length !== 0 && (
        <OrbitImages
          images={albumImages}
          shape="ellipse"
          radiusX={340}
          radiusY={80}
          rotation={-8}
          duration={30}
          itemSize={100}
          responsive={true}
          radius={160}
          direction="normal"
          fill
          showPath
          paused={false}
        />
      )}

      {error && <p style={{ color: 'red', textAlign: 'center', padding: '1rem' }}>{error}</p>}
      {loading && <p style={{ textAlign: 'center', padding: '1rem' }}>{t('loading.message')}</p>}
    </div>
  );
}
