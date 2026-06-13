// src/context/FavoritesContext.js
import React, { createContext, useState, useCallback } from 'react';
import { getPlaylistSongs } from "@/services/playlistsSongs";

export const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [favoriteSongsCount, setFavoriteSongsCount] = useState(0);
  const [loadingCount, setLoadingCount] = useState(false);

  const addFavorite = useCallback((songId) => {
    const normalizedId = String(songId);
    setFavoriteIds(prev => {
      const next = new Set(prev);
      next.add(normalizedId);
      return next;
    });
  }, []);

  const removeFavorite = useCallback((songId) => {
    const normalizedId = String(songId);
    setFavoriteIds(prev => {
      const next = new Set(prev);
      next.delete(normalizedId);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((songId) => {
    const normalizedId = String(songId);
    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (next.has(normalizedId)) next.delete(normalizedId);
      else next.add(normalizedId);
      return next;
    });
  }, []);

  const isFavorite = useCallback((songId) => favoriteIds.has(String(songId)), [favoriteIds]);
  const setAllFavorites = useCallback((ids) => setFavoriteIds(new Set((ids ?? []).map(String))), []);

  // ----- favoriteSongsCount API et helpers -----
  const fetchFavoriteCount = useCallback(async (playlistId) => {
    if (!playlistId) return 0;
    try {
      setLoadingCount(true);
      // on récupère 1 item pour obtenir meta.total
      const resp = await getPlaylistSongs(playlistId, 1, 1);
      const total = Number(resp?.meta?.total ?? resp?.data?.length ?? 0);
      setFavoriteSongsCount(total);
      return total;
    } catch (err) {
      console.error('fetchFavoriteCount error', err);
      return 0;
    } finally {
      setLoadingCount(false);
    }
  }, []);

  const setFavoriteCount = useCallback((n) => setFavoriteSongsCount(Number(n ?? 0)), []);
  const incrementFavoriteCount = useCallback(() => setFavoriteSongsCount(prev => Number(prev ?? 0) + 1), []);
  const decrementFavoriteCount = useCallback(() => setFavoriteSongsCount(prev => Math.max(0, Number(prev ?? 0) - 1)), []);

  return (
    <FavoritesContext.Provider value={{
      favoriteIds,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      isFavorite,
      setAllFavorites,
      // counts
      favoriteSongsCount,
      loadingCount,
      fetchFavoriteCount,
      setFavoriteCount,
      incrementFavoriteCount,
      decrementFavoriteCount,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}
