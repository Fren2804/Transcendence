import { useEffect, useContext } from 'react';
import { IsSongFavorite, AddSongInPlaylistById, DeleteSongInPlaylistById } from '@/services/playlistsSongs';
import { useAuth } from '@/context/AuthContext';
import { FavoritesContext } from '@/context/FavoritesContext';

export function useSongFavorite(trackId) {
  const { user, favoritePlaylistId } = useAuth();
  const {
    isFavorite = () => false,
    addFavorite = () => {},
    removeFavorite = () => {},
  } = useContext(FavoritesContext) || {};
  const normalizedTrackId = trackId != null ? String(trackId) : null;

  const isLiked = isFavorite(normalizedTrackId);

  // Cargar si la canción está en favoritos y actualizar el contexto
  useEffect(() => {
    const checkFavorite = async () => {
      try {
        if (user?.id && normalizedTrackId && favoritePlaylistId) {
          const result = await IsSongFavorite(Number(normalizedTrackId));
          if (result) {
            addFavorite(normalizedTrackId);
          } else {
            removeFavorite(normalizedTrackId);
          }
        }
      } catch (err) {
        console.error("Error checking favorite:", err);
      }
    };

    checkFavorite();
  }, [user?.id, normalizedTrackId, favoritePlaylistId, addFavorite, removeFavorite]);

  // Manejar agregar/quitar de favoritos
  const toggleFavorite = async (liked) => {
    try {
      if (!favoritePlaylistId || !normalizedTrackId) return;

      if (liked) {
        const result = await AddSongInPlaylistById(String(favoritePlaylistId), Number(normalizedTrackId));
        addFavorite(normalizedTrackId);
      } else {
        const result = await DeleteSongInPlaylistById(String(favoritePlaylistId), normalizedTrackId);
        removeFavorite(normalizedTrackId);
      }
    } catch (err) {
      console.error("Error toggling favorite:", err);
    }
  };

  return { isLiked, toggleFavorite };
}
