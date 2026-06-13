// src/components/AddToPlaylistModal/AddToPlaylistModal.jsx
import React, { useState, useEffect, useContext } from "react";
import "./AddToPlaylistModal.css";
import { XIcon, CheckIcon, MusicIcon } from "@/assets/icons";
import { useTranslation } from 'react-i18next';
import { useAuth } from "@/context/AuthContext";
import { FavoritesContext } from "@/context/FavoritesContext";
import { ImageWithFallback } from "../ImageWithFallback/ImageWithFallback";
import likedTracksLogo from "@/assets/images/playlists/likedtrackslogo.png";

export default function AddToPlaylistModal({
  open,
  onClose,
  track,
  playlists = [],
  onAddToPlaylist,
}) {
  const [addedPlaylists, setAddedPlaylists] = useState(new Set());
  const [addError, setAddError] = useState("");
  const { t } = useTranslation();
  const { favoritePlaylistId } = useAuth();
  const {
    favoriteSongsCount,
    fetchFavoriteCount,
    loadingCount,
    addFavorite,
    incrementFavoriteCount,
  } = useContext(FavoritesContext) || {};

  // Précharger le compteur de la playlist favoris si nécessaire
  useEffect(() => {
    if (favoritePlaylistId && typeof fetchFavoriteCount === 'function') {
      fetchFavoriteCount(favoritePlaylistId).catch(err => {
        console.error("fetchFavoriteCount failed", err);
      });
    }
  }, [favoritePlaylistId, fetchFavoriteCount]);

  // Reset added state when modal opens/closes or track changes
  useEffect(() => {
    if (!open) {
      setAddedPlaylists(new Set());
      setAddError("");
    }
  }, [open, track?.id]);

  if (!open || !track) return null;

  const handleAdd = async (playlist) => {
    const pid = String(playlist.id);
    try {
      setAddError("");
      if (!onAddToPlaylist) return;

      await onAddToPlaylist(track, playlist);

      if (String(favoritePlaylistId) === String(playlist.id)) {
        if (typeof addFavorite === 'function' && track?.id != null) {
          addFavorite(track.id);
        }
        if (typeof incrementFavoriteCount === 'function') {
          incrementFavoriteCount();
        }
      }

      setAddedPlaylists(prev => {
        const copy = new Set(prev);
        copy.add(pid);
        return copy;
      });
    } catch (err) {
      //console.error("Error adding to playlist:", err);
      setAddError(t('modal.AddToPlaylist.error'));
      return;
    }

    // feedback visuel temporaire
    setTimeout(() => {
      setAddedPlaylists(prev => {
        const copy = new Set(prev);
        copy.delete(pid);
        return copy;
      });
    }, 1500);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{t('modal.AddToPlaylist.title')}</h2>
          <button className="close-btn" onClick={onClose}><XIcon size={20} /></button>
        </div>

        <div className="track-info">
          <ImageWithFallback src={track.coverUrl} alt="" className="track-cover" />
          <div>
            <h3>{track.title}</h3>
            <p>{track.artist.name}</p>
          </div>
        </div>

        {addError && (
          <p className="added-error">{addError}</p>
        )}

        <div className="playlist-list">
          {playlists.length === 0 ? (
            <div className="empty">
              <MusicIcon size={32} />
              <p>{t('modal.AddToPlaylist.empty')}</p>
            </div>
          ) : (
            playlists.map((p) => {
              const pid = String(p.id);
              const isFavorite = favoritePlaylistId && String(favoritePlaylistId) === pid;
              const nbrTrack = isFavorite ? Number(favoriteSongsCount ?? p.songsCount ?? 0) : Number(p.songsCount ?? 0);
              const isAdded = addedPlaylists.has(pid);
              const label = t('playlist.detailPage.tracks', { count: nbrTrack });
              const playlistImg = isFavorite ? likedTracksLogo : p.coverKey

              return (
                <button key={pid} className="playlist-item" onClick={() => handleAdd(p)} type="button">
                  <ImageWithFallback src={playlistImg} alt="" className="playlist-cover" />
                  <div className="playlist-info">
                    <h4>{isFavorite ? t("playlist.detailPage.likedTracks") : p.title}</h4>
                    <p>{label}</p>
                  </div>

                  {isAdded && (
                    <div className="added-check"><CheckIcon size={16} /></div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
