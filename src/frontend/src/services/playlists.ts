// Base URL for all playlist-related API calls
import axios from 'axios';
import { PLAYLISTS_API_URL, getAuthHeaders, getToken } from '../config/api';

function getErrorMessage(err: any) {
  const backendMessage =
    err?.response?.data?.message ||
    err?.data?.message ||
    err?.message;

  if (Array.isArray(backendMessage)) return backendMessage[0];
  if (typeof backendMessage === 'string') return backendMessage;

  return 'An unknown error occurred';
}

/* -----------------------------------------------------------
   PLAYLIST CRUD (Create, Read, Update, Delete)
   ----------------------------------------------------------- */

// Get ALL playlists
export async function getPlaylists(page: number = 1, limit: number = 20, search?: string) {
  try {
    const token = getToken();
    const params: any = { page, limit };

    if (search) {
      params.search = search;
    }

    const response = await axios.get(`${PLAYLISTS_API_URL}`, {
      params,
      withCredentials: !token,
      headers: getAuthHeaders(),
    });

    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}

// GET playlists for a user
// Backend: /playlists/user/{userId}?page=1&limit=20&userId=...
export async function getPlaylistsByUser(
  page: number = 1,
  limit: number = 20,
) {
  try {
    const token = getToken();

    const response = await axios.get(`${PLAYLISTS_API_URL}/user`, {
      params: { page, limit},
      withCredentials: !token,
      headers: getAuthHeaders(),
    });

    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}

/**
 * Create a new playlist.
 * POST /playlists
 * Backend expects: userId, title, bio, coverKey, fav
 */
export async function createPlaylist(data: {
  title: string;
  bio?: string;
  coverKey?: string;
  fav?: boolean;
}) {
  try {
    const token = getToken();

    const payload = {
      title: data.title,
      bio: data.bio ?? '',
      coverKey: data.coverKey ?? '',
      fav: data.fav ?? false,
    };

    const response = await axios.post(`${PLAYLISTS_API_URL}`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
    });

    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}

/* -----------------------------------------------------------
   PLAYLIST BY ID
   ----------------------------------------------------------- */

// Get one playlist
export async function getPlaylistID(id: string) {
  try {
    const token = getToken();
    const response = await axios.get(`${PLAYLISTS_API_URL}/${id}`, {
      withCredentials: !token,
      headers: getAuthHeaders(),
    });

    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}

// Update one playlist
// Backend: PATCH /playlists/{id} with { bio, coverKey }
export async function updatePlaylistID(
  id: string,
  data: { bio?: string; coverKey?: string },
) {
  try {
    const token = getToken();
    const response = await axios.patch(`${PLAYLISTS_API_URL}/${id}`, data, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
    });

    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}

// Delete one playlist
export async function deletePlaylistID(id: string) {
  try {
    const token = getToken();
    const response = await axios.delete(`${PLAYLISTS_API_URL}/${id}`, {
      headers: getAuthHeaders(),
    });

    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}

/**
 * Get the favorites playlist for a user.
 * GET /playlists/favorites?userId={userId}
 */
export async function getFavoritePlaylist() {
  try {
    const token = getToken();
    const response = await axios.get(`${PLAYLISTS_API_URL}/favorites`, {
      withCredentials: !token,
      headers: getAuthHeaders(),
    });

    return response.data;
  } catch (err: any) {
    throw new Error(getErrorMessage(err));
  }
}
