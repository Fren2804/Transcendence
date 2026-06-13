import { getSongs } from "@/services/song";
import { getUserHistorialSongs } from '@/services/historialSongs';

// localStorage key used to persist the music player state.
export const MUSIC_STATE_KEY = "musicState";

// Playback modes
export const MODE_GLOBAL = "global";
export const MODE_PLAYLIST = "playlist";
export const MODE_ROOM = "room";

// Default values used at startup and as fallback when persisted fields are missing.
export const DEFAULT_MUSIC_STATE = {
  volume: 30,
  volumebeforeMute: 30,
  isRepeat: false,
  isShuffle: false,
  currentTime: 0,
  duration: 0,
  history: [],
};

// Shared limits/constants for the player behavior.
export const VOLUME_MAX = 100;

// Room payloads send artist as a string; API songs use { name }.
export function normalizeTrack(track) {
  if (!track || typeof track !== "object") return track;

  const artistName =
    typeof track.artist === "string"
      ? track.artist
      : track.artist?.name ?? "";

  return {
    ...track,
    artist: { name: artistName },
    coverUrl: track.coverUrl || track.signedCoverUrl || null,
  };
}

// Get Max song ID in the backend
export async function getMaxSongId() {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      //console.warn("No token found, cannot fetch max song ID");
      return 1;
    }
    const songData = await getSongs(1, 1);
    return songData?.meta?.total || 1;
  } catch (err) {
    console.error("Failed to fetch max song ID:", err);
    return 1;
  }
}

// Load the current user's historial songs as the initial music history.
export async function getInitialHistory(userId) {
  if (!userId) {
    return [];
  }

  try {
    const historial = await getUserHistorialSongs(1, 6);
    return historial?.data || [];
  } catch (err) {
    console.error("Failed to fetch user historial songs:", err);
    return [];
  }
}
