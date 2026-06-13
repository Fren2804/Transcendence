import { DEFAULT_MUSIC_STATE, normalizeTrack, MODE_GLOBAL } from "./music.constants";
import { loadMusicState, saveMusicState } from "./music.storage";

export const restoreMusicState = async ({ getSongById, audioRef, setters }) => {
  const savedState = loadMusicState();

  if (!savedState || !savedState.currentTrackId) return null;

  try {
    const token = localStorage.getItem("token");
    if (!token) {
      //console.warn("No token found, cannot fetch max song ID");
      return null;
    }

    const trackData = await getSongById(savedState.currentTrackId);


    setters.setCurrentTrack(normalizeTrack(trackData));
    setters.setVolume(savedState.volume ?? DEFAULT_MUSIC_STATE.volume);
    setters.setVolumebeforeMute(
      savedState.volumebeforeMute ?? savedState.volume ?? DEFAULT_MUSIC_STATE.volumebeforeMute,
    );
    setters.setIsRepeat(savedState.isRepeat ?? DEFAULT_MUSIC_STATE.isRepeat);
    setters.setIsShuffle(savedState.isShuffle ?? DEFAULT_MUSIC_STATE.isShuffle);
    setters.setCurrentTime(savedState.currentTime ?? DEFAULT_MUSIC_STATE.currentTime);
    setters.setDuration(savedState.duration ?? trackData.duration ?? DEFAULT_MUSIC_STATE.duration);

    // Restore playback mode (falls back to global if missing or invalid)
    setters.setPlaybackMode(savedState.playbackMode ?? MODE_GLOBAL);

    // Restore local navigation history (array of track IDs → resolve to track objects)
    if (Array.isArray(savedState.historyIds) && savedState.historyIds.length > 0) {
      const resolved = await Promise.all(
        savedState.historyIds.map((id) => getSongById(id).catch(() => null)),
      );
      setters.setHistory(resolved.filter(Boolean).map(normalizeTrack));
    }

    // Restore queue (array of track IDs → resolve to track objects)
    if (Array.isArray(savedState.queueIds) && savedState.queueIds.length > 0) {
      const resolvedQueue = await Promise.all(
        savedState.queueIds.map((id) => getSongById(id).catch(() => null)),
      );
      const queue = resolvedQueue.filter(Boolean).map(normalizeTrack);
      setters.setQueue(queue);

      // Restore the matching queue index for the current track
      const idx = queue.findIndex((t) => t?.id === trackData?.id);
      setters.setQueueIndex(idx !== -1 ? idx : 0);
    }

    audioRef.current.src = trackData.songUrl || trackData.songKey;
    audioRef.current.currentTime = savedState.currentTime ?? DEFAULT_MUSIC_STATE.currentTime;
    audioRef.current.volume = (savedState.volume ?? DEFAULT_MUSIC_STATE.volume) / 100;

    setters.setIsPlaying(false);
    return {
      trackData,
      roomId: savedState.roomId ?? null,
      playbackMode: savedState.playbackMode ?? MODE_GLOBAL,
    };
  } catch (error) {
    console.error("Error restoring music state:", error);
    return null;
  }
};

export const persistMusicState = ({
  currentTrack,
  isPlaying,
  volume,
  volumebeforeMute,
  isRepeat,
  isShuffle,
  currentTime,
  duration,
  playbackMode,
  queue,
  history,
  roomId,
}) => {
  saveMusicState({
    currentTrackId: currentTrack?.id || null,
    isPlaying,
    volume,
    volumebeforeMute,
    isRepeat,
    isShuffle,
    currentTime,
    duration,
    playbackMode,
    // Persist only IDs to keep the payload small
    queueIds: queue?.map((t) => t?.id).filter(Boolean) ?? [],
    historyIds: history?.map((t) => t?.id).filter(Boolean) ?? [],
    roomId: roomId ?? null,
  });
};
