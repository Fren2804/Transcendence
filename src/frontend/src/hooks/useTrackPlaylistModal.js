import { useContext, useEffect, useState } from 'react';
import { getPlaylistsByUser, getPlaylistID } from '@/services/playlists';
import { AddSongInPlaylistById } from '@/services/playlistsSongs';
import { useAuth } from '@/context/AuthContext';
import { FavoritesContext } from '@/context/FavoritesContext';

export function useTrackPlaylistModal() {
  const { user, favoritePlaylistId } = useAuth();
  const { fetchFavoriteCount } = useContext(FavoritesContext) || {};
  const [playlists, setPlaylists] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(null);

  useEffect(() => {
    const fetchPlaylists = async () => {
      if (!user?.id) {
        setPlaylists([]);
        return;
      }

      try {
        const [playlistsData, favoritePlaylistData] = await Promise.all([
          getPlaylistsByUser(1, 100),
          favoritePlaylistId ? getPlaylistID(favoritePlaylistId) : Promise.resolve(null),
        ]);

        const allPlaylists = favoritePlaylistData
          ? [favoritePlaylistData, ...(playlistsData.data || [])]
          : (playlistsData.data || []);

        if (favoritePlaylistId && typeof fetchFavoriteCount === 'function') {
          fetchFavoriteCount(favoritePlaylistId).catch(err => console.error('fetchFavoriteCount failed', err));
        }

        setPlaylists(allPlaylists);
      } catch (err) {
        console.error('Error fetching playlists:', err);
        setPlaylists([]);
      }
    };

    fetchPlaylists();
  }, [user?.id, favoritePlaylistId, fetchFavoriteCount]);

  const addTrackToPlaylist = async (trackId, playlistId) => {
    try {
      const response = await AddSongInPlaylistById(String(playlistId), Number(trackId));
      if ("code" in response) {
        throw new Error(response.message);
      }
      setPlaylists(prev =>
        prev.map(p =>
          String(p.id) === String(playlistId)
            ? { ...p, songsCount: (p.songsCount ?? 0) + 1 }
            : p
        )
      );
    } catch (err) {
      //console.error('Error adding track to playlist:', err);
      throw err;
    }
  };

  const openPlaylistModal = (track) => {
    setSelectedTrack(track);
    setOpenModal(true);
  };

  const closePlaylistModal = () => {
    setOpenModal(false);
    setSelectedTrack(null);
  };

  return {
    playlists,
    openModal,
    selectedTrack,
    addTrackToPlaylist,
    openPlaylistModal,
    closePlaylistModal,
  };
}
