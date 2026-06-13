import axios from 'axios';
import { HISTORIAL_SONGS_API_URL, getAuthHeaders } from '../config/api';

export const addSongToHistorial = async (songId: number) => {
  try {
    const response = await axios.post(
      HISTORIAL_SONGS_API_URL,
      { songId },
      { headers: getAuthHeaders() },
    );
    return response.data;
  } catch (error) {
    console.error('Error adding song to historial:', error);
    throw error;
  }
};

export const getUserHistorialSongs = async (page = 1, limit = 20) => {
  try {
    const response = await axios.get(`${HISTORIAL_SONGS_API_URL}/user`, {
      params: {
        page,
        limit,
      },
      headers: getAuthHeaders(),
    });
    const entries = response.data?.data || [];

    return {
      data: entries.map((entry: any) => ({
        ...entry.song,
        historialSongId: entry.id,
        historialId: entry.historialId,
        playedAt: entry.playedAt,
      })),
      total: response.data?.total || 0,
      page: response.data?.page || page,
      limit: response.data?.limit || limit,
    };
  } catch (error) {
    console.error('Error fetching historial songs:', error);
    throw error;
  }
};

export const deleteHistorialSong = async (id: number) => {
  try {
    const response = await axios.delete(`${HISTORIAL_SONGS_API_URL}/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting historial song:', error);
    throw error;
  }
};
