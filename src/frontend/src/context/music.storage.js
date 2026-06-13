import { MUSIC_STATE_KEY } from "./music.constants";

// Serialize and save player state in localStorage.
export const saveMusicState = (state) => {
  try {
    localStorage.setItem(MUSIC_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Error saving to localStorage:", error);
  }
};

// Load and deserialize player state from localStorage.
export const loadMusicState = () => {
  try {
    const saved = localStorage.getItem(MUSIC_STATE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return null;
  }
};
