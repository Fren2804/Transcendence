export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const AUTH_API_URL = `${API_BASE_URL}/auth`;
export const ANALYTICS_API_URL = `${API_BASE_URL}/analytics`;
export const USERS_API_URL = `${API_BASE_URL}/users`;
export const FRIENDSHIPS_API_URL = `${API_BASE_URL}/friendships`;
export const INVITATIONS_API_URL = `${API_BASE_URL}/invitations`;
export const HISTORIAL_SONGS_API_URL = `${API_BASE_URL}/historial-songs`;
export const MUSICGENRES_API_URL = `${API_BASE_URL}/musicGenre`;
export const PLAYLISTS_API_URL = `${API_BASE_URL}/playlists`;
export const PLAYLIST_SONGS_API_URL = `${API_BASE_URL}/playlist-songs`;
export const SONGS_API_URL = `${API_BASE_URL}/songs`;
export const USER_ME_API_URL = `${API_BASE_URL}/user/me`;
export const ROOMS_API_URL = `${API_BASE_URL}/rooms`;





export function getToken(): string | null {
  return localStorage.getItem('token');
}

export function getAuthHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}