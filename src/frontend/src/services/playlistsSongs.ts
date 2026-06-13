import axios from 'axios';
import { PLAYLIST_SONGS_API_URL, getAuthHeaders, getToken } from '../config/api';

function getErrorMessage(err: any) {
  const backendMessage =
    err?.response?.data?.message ||
    err?.data?.message ||
    err?.message;

  if (Array.isArray(backendMessage)) return backendMessage[0];
  if (typeof backendMessage === 'string') return backendMessage;

  return 'An unknown error occurred';
}

export async function getPlaylistSongs(playlistId: string, page = 1, limit = 20) {
  try {
    const token = getToken();
    const response = await axios.get(`${PLAYLIST_SONGS_API_URL}/${playlistId}`, {
      params: { page, limit },
      withCredentials: !token,
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}

export async function AddSongInPlaylistById(
  playlistId: string,
  songId: number,
) {
  try {
    const response = await axios.post(
      PLAYLIST_SONGS_API_URL,
      {
        playlistId,
        songId: Number(songId),
      },
      {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      },
    );

    return response.data;
  } catch (err: any) {
    return err;
  }
}

export async function DeleteSongInPlaylistById(
  playlistId: string,
  songId: string | number,
) {
  try {
    const response = await axios.delete(
      `${PLAYLIST_SONGS_API_URL}/${playlistId}/${songId}`,
      {
        headers: getAuthHeaders(),
      },
    );

    return response.data;
  } catch (err: any) {
    return err;
  }
}

export async function IsSongFavorite(songId: number) {
  const res = await axios.get(`${PLAYLIST_SONGS_API_URL}/favorite`, {
    params: { songId },
    headers: getAuthHeaders(),
  });

  return res.data.isFavorite || res.data;
}
