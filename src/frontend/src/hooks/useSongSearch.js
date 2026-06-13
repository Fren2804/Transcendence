import { useState, useEffect } from "react";
import { getSongs } from "@/services/song";

export function useSongSearch(searchQuery, options = {}) {
  const {
    limit = 20,
    filters = null,
  } = options;

  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  useEffect(() => {
    let isMounted = true;

    async function fetchSongs() {
      setLoading(true);
      setError(null);

      const result = await getSongs(
        page,
        limit,
        searchQuery,
        filters?.sortBy,
        filters?.order,
        filters?.genreId,
        filters?.minDuration,
        filters?.maxDuration
      );

      if (!isMounted) return;

      if (typeof result === "string") {
        setError(result);
        setTracks([]);
      } else {
        setTracks(result.data || []);
        setTotalPages(result.meta?.totalPages || 1);
      }

      setLoading(false);
    }

    fetchSongs();
    return () => { isMounted = false };
  }, [searchQuery, page, limit, filters]);

  return {
    tracks,
    loading,
    error,
    page,
    totalPages,
    setPage,
  };
}
