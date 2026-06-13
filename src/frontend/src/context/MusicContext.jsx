import React, { createContext, useMemo, useState, useEffect, useRef, useCallback } from "react";
import { getSongById } from "../services/song";
import { VOLUME_MAX, DEFAULT_MUSIC_STATE, getMaxSongId, MODE_GLOBAL, MODE_PLAYLIST, MODE_ROOM, normalizeTrack } from "./music.constants";
import { persistMusicState, restoreMusicState } from "./music.persistence";
import { addSongToHistorial, getUserHistorialSongs } from "../services/historialSongs";
import { useAuth } from "@/context/AuthContext";
import { useRooms } from "@/context/RoomsWebSocketsContext";

export const MusicContext = createContext();
export const MusicProgressContext = createContext();

export const MusicProvider = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(DEFAULT_MUSIC_STATE.isPlaying);
  const [isRepeat, setIsRepeat] = useState(DEFAULT_MUSIC_STATE.isRepeat);
  const [isShuffle, setIsShuffle] = useState(DEFAULT_MUSIC_STATE.isShuffle);
  const [volume, setVolume] = useState(DEFAULT_MUSIC_STATE.volume);
  const [volumebeforeMute, setVolumebeforeMute] = useState(DEFAULT_MUSIC_STATE.volumebeforeMute);
  const [currentTime, setCurrentTime] = useState(DEFAULT_MUSIC_STATE.currentTime);
  const [duration, setDuration] = useState(DEFAULT_MUSIC_STATE.duration);
  const [isMutedInRoom, setIsMutedInRoom] = useState(false);

  // Local navigation history (global mode only — used for skipBack)
  const [history, setHistory] = useState(DEFAULT_MUSIC_STATE.history);

  // Backend history: the 6 most recently listened tracks (shown on Home)
  const [recentTracks, setRecentTracks] = useState([]);
  // Increments each time a POST to the backend history succeeds — lets Home re-fetch analytics
  const [historyRefreshToken, setHistoryRefreshToken] = useState(0);

  // Playlist mode state
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(null);

  // Explicit playback mode — not persisted, always resets to global on refresh
  const [playbackMode, setPlaybackMode] = useState(MODE_GLOBAL);
  const [currentRoomId, setCurrentRoomId] = useState(null);

  const [maxSongId, setMaxSongId] = useState(1);
  const volumeMax = VOLUME_MAX;
  const audioRef = useRef(new Audio());
  const hasInitialized = useRef(false);
  const lastTimeUiSyncRef = useRef(0);
  const lastPersistedTimeRef = useRef(0);

  // Tracks consecutive seconds played for the current track.
  // Resets when the track changes or playback pauses.
  const listenTimerRef = useRef(null);
  const hasPostedForCurrentTrackRef = useRef(false);

  // Refs to track previous values of arrays — avoids re-persisting on every timeupdate
  const prevQueueRef = useRef([]);
  const prevHistoryRef = useRef([]);

  const { user } = useAuth();
  const { joinRoom: joinRoomSocket, roomState, snapshot } = useRooms();

  const currentTimeRef = useRef(currentTime);
  useEffect(() => { currentTimeRef.current = currentTime; }, [currentTime]);

  const historyRef = useRef(history);
  useEffect(() => { historyRef.current = history; }, [history]);

  const currentTrackRef = useRef(currentTrack);
  useEffect(() => { currentTrackRef.current = currentTrack; }, [currentTrack]);

  // Pause music on logout
  useEffect(() => {
    if (!user) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [user]);

  // Restore player state and fetch max song ID on first mount
  useEffect(() => {
    const restoreSavedState = async () => {
      const total = await getMaxSongId();
      setMaxSongId(total);

      const restoredState = await restoreMusicState({
        getSongById,
        audioRef,
        setters: {
          setCurrentTrack,
          setVolume,
          setVolumebeforeMute,
          setIsRepeat,
          setIsShuffle,
          setCurrentTime,
          setDuration,
          setHistory,
          setIsPlaying,
          setPlaybackMode,
          setQueue,
          setQueueIndex,
        },
      });

      setCurrentRoomId(restoredState?.roomId ?? null);
      if (restoredState?.playbackMode === MODE_ROOM) {
        setVolume(0);
        setIsMutedInRoom(true);
      }

      hasInitialized.current = true;
    };

    restoreSavedState();
  }, []);

  // Fetch the 6 most recent backend history tracks on mount and after each POST
  useEffect(() => {
    if (!user?.id) return;

    const fetchRecentTracks = async () => {
      try {
        const result = await getUserHistorialSongs(1, 6);
        setRecentTracks(result?.data || []);
      } catch (err) {
        console.error("Failed to fetch recent tracks:", err);
      }
    };

    fetchRecentTracks();
  }, [user?.id, historyRefreshToken]);

  // Persist player state (queue/playbackMode are session-only and not persisted)
  useEffect(() => {
    if (!hasInitialized.current) return;

    const canPersistCurrentTime =
      !isPlaying || Math.abs(currentTime - lastPersistedTimeRef.current) >= 1;

    if (!canPersistCurrentTime) return;

    lastPersistedTimeRef.current = currentTime;

    persistMusicState({
      currentTrack,
      isPlaying,
      volume,
      volumebeforeMute,
      isRepeat,
      isShuffle,
      currentTime,
      duration,
      playbackMode,
      roomId: playbackMode === MODE_ROOM ? currentRoomId : null,
      queue: prevQueueRef.current,
      history: prevHistoryRef.current,
    });
  }, [
    currentTrack,
    isPlaying,
    volume,
    volumebeforeMute,
    isRepeat,
    isShuffle,
    currentTime,
    duration,
    playbackMode,
    // queue and history intentionally excluded — see separate effect below
  ]);

  // Persist queue only when it actually changes (reference equality),
  // independently of the high-frequency time effect.
  useEffect(() => {
    prevQueueRef.current = queue;
    if (!hasInitialized.current) return;

    persistMusicState({
      currentTrack,
      isPlaying,
      volume,
      volumebeforeMute,
      isRepeat,
      isShuffle,
      currentTime,
      duration,
      playbackMode,
      roomId: playbackMode === MODE_ROOM ? currentRoomId : null,
      queue,
      history: prevHistoryRef.current,
    });
  }, [queue]); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist history only when it actually changes (reference equality),
  // independently of the high-frequency time effect.
  useEffect(() => {
    prevHistoryRef.current = history;
    if (!hasInitialized.current) return;

    persistMusicState({
      currentTrack,
      isPlaying,
      volume,
      volumebeforeMute,
      isRepeat,
      isShuffle,
      currentTime,
      duration,
      playbackMode,
      roomId: playbackMode === MODE_ROOM ? currentRoomId : null,
      queue: prevQueueRef.current,
      history,
    });
  }, [history]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (playbackMode !== MODE_ROOM || !currentRoomId) return;

    const syncState = roomState?.syncState ?? snapshot?.syncState;
    if (!syncState?.startedAt) return;

    const drift = roomState?.serverNow ? Date.now() - roomState.serverNow : 0;
    const elapsed = (Date.now() - drift - syncState.startedAt) / 1000;
    const safeElapsed = Math.max(0, elapsed);

    if (audioRef.current && Number.isFinite(safeElapsed)) {
      audioRef.current.currentTime = safeElapsed;
      setCurrentTime(safeElapsed);
    }
  }, [playbackMode, currentRoomId, roomState, snapshot]);

  // --- BACKEND HISTORY: 5-second consecutive listen timer ---
  // Starts when playing, clears on pause or track change.
  // Posts every qualifying 5-second listen, even if the same track appears again.
  const startListenTimer = useCallback((track) => {
    clearTimeout(listenTimerRef.current);

    listenTimerRef.current = setTimeout(async () => {
      if (!user?.id || !track?.id)
        return;
      if (hasPostedForCurrentTrackRef.current)
        return;

      try {
        await addSongToHistorial(track.id);
        hasPostedForCurrentTrackRef.current = true;
        setHistoryRefreshToken((t) => t + 1);
      } catch (err) {
        console.error("Failed to post to historial:", err);
      }
    }, 5000);
  }, [user?.id]);

  const stopListenTimer = useCallback(() => {
    clearTimeout(listenTimerRef.current);
  }, []);

  // Start/stop the listen timer based on isPlaying and currentTrack
  useEffect(() => {
    if (isPlaying && currentTrack) {
      startListenTimer(currentTrack);
    } else {
      stopListenTimer();
    }

    return () => stopListenTimer();
  }, [isPlaying, currentTrack, startListenTimer, stopListenTimer]);

  // --- RANDOM TRACK (global) ---
  const getRandomTrack = useCallback(async (currentId) => {
    let randomId = currentId;
    while (randomId === currentId) {
      randomId = Math.floor(Math.random() * maxSongId) + 1;
    }
    return await getSongById(randomId);
  }, [maxSongId]);

  // --- RANDOM TRACK (playlist) ---
  const getRandomQueueIndex = useCallback((currentIdx, queueLength) => {
    if (queueLength === 1) return 0;
    let nextIdx = currentIdx;
    while (nextIdx === currentIdx) {
      nextIdx = Math.floor(Math.random() * queueLength);
    }
    return nextIdx;
  }, []);

  // --- SHUFFLE ---
  const handleShuffle = useCallback(() => setIsShuffle((prev) => !prev), []);

  // --- REPEAT ---
  const handleRepeat = useCallback(() => setIsRepeat((prev) => !prev), []);

  // --- PLAY ---
  // skipHistory: true prevents pushing currentTrack into local history (used by skipBack).
  // mode: overrides playbackMode for this play action.
  const handlePlay = useCallback(async (track, { skipHistory = false, mode = playbackMode, roomId = null } = {}) => {
    setPlaybackMode(mode);
    if (mode === MODE_ROOM) {
      setCurrentRoomId(roomId ?? currentRoomId);
    } else {
      setCurrentRoomId(null);
    }
    try {
      //console.log('Playing track:', track, 'with options:', currentTrack);
      if (!track) return;

      if (currentTrack?.id !== track.id) {
        // Reset the 5s listen timer and post-guard for the new track
        hasPostedForCurrentTrackRef.current = false;
        stopListenTimer();

        // Only record local navigation history in global mode, and not when going back
        if (mode === MODE_GLOBAL && currentTrack && !skipHistory) {
          setHistory((h) => [...h, currentTrack]);
        }

        let trackData = track;
        if (!track.signedSongUrl && !track.songUrl) {
          trackData = await getSongById(track.id);
        }

        trackData = normalizeTrack(trackData);

        setCurrentTrack(trackData);
        setDuration(trackData.duration);

        audioRef.current.src = trackData.signedSongUrl || trackData.songUrl;
        if (mode !== MODE_ROOM) {
          audioRef.current.currentTime = 0;
          setCurrentTime(0);
        }

        // Sync queueIndex if the track is found in the queue
        const idx = queue.findIndex((q) => q?.id === trackData?.id);
        if (idx !== -1) setQueueIndex(idx);
      }

      await audioRef.current.play();
      setIsPlaying(true);
    } catch (error) {
      //console.error("Error playing track:", error);
      setIsPlaying(false);
    }
  }, [currentTrack, playbackMode, queue, stopListenTimer, currentRoomId]);

  // --- SKIP BACK ---
  const handleSkipBack = useCallback(() => {
    if (currentTimeRef.current > 5) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      audioRef.current.play();
      return;
    }

    if (playbackMode === MODE_PLAYLIST) {
      if (isShuffle) {
        const nextIdx = getRandomQueueIndex(queueIndex, queue.length);
        setQueueIndex(nextIdx);
        handlePlay(queue[nextIdx], { mode: MODE_PLAYLIST });
      } else {
        const prevIdx = queueIndex === 0 ? queue.length - 1 : queueIndex - 1;
        setQueueIndex(prevIdx);
        handlePlay(queue[prevIdx], { mode: MODE_PLAYLIST });
      }
      return;
    }

    // Global mode: go back in local history, or restart current if empty
    const currentHistory = historyRef.current;
    if (currentHistory.length > 0) {
      const previousTrack = currentHistory[currentHistory.length - 1];
      setHistory((h) => h.slice(0, -1));
      handlePlay(previousTrack, { skipHistory: true, mode: MODE_GLOBAL });
    } else {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      audioRef.current.play();
    }
  }, [playbackMode, isShuffle, queueIndex, queue, handlePlay, getRandomQueueIndex]);

  // --- NEXT ---
  const handleNext = useCallback(async () => {
    if (playbackMode === MODE_PLAYLIST && queue.length > 0) {
      if (isShuffle) {
        const nextIdx = getRandomQueueIndex(queueIndex, queue.length);
        setQueueIndex(nextIdx);
        handlePlay(queue[nextIdx], { mode: MODE_PLAYLIST });
      } else {
        const nextIdx = queueIndex === null ? 0 : (queueIndex + 1) % queue.length;
        setQueueIndex(nextIdx);
        handlePlay(queue[nextIdx], { mode: MODE_PLAYLIST });
      }
      return;
    }

    // Global mode
    if (isShuffle) {
      const randomTrack = await getRandomTrack(currentTrack?.id);
      handlePlay(randomTrack);
      return;
    }

    const track = currentTrackRef.current;
    const nextId = track ? track.id + 1 : 1;
    try {
      const nextTrack = await getSongById(nextId <= maxSongId ? nextId : 1);
      handlePlay(nextTrack);
    } catch {
      const firstTrack = await getSongById(1);
      handlePlay(firstTrack);
    }
  }, [playbackMode, queue, queueIndex, isShuffle, maxSongId, handlePlay, getRandomTrack, getRandomQueueIndex]);

  // --- VOLUME ---
  const muteVolume = useCallback((mode = playbackMode) => {
    setVolume((v) => {
      if (v === 0) {
        if (mode === MODE_ROOM)
          setIsMutedInRoom(false);
        return volumebeforeMute;
      }
      setVolumebeforeMute(v);
      if (mode === MODE_ROOM)
        setIsMutedInRoom(true);
      return 0;
    });
  }, [volumebeforeMute, playbackMode]);

  const resumeRoomPlayback = useCallback(async () => {
    if (!currentTrack || !currentRoomId) return;

    if (isMutedInRoom) {
      muteVolume(MODE_ROOM);
    }

    joinRoomSocket(currentRoomId);
    await handlePlay(currentTrack, { mode: MODE_ROOM, roomId: currentRoomId });
  }, [currentTrack, currentRoomId, isMutedInRoom, muteVolume, joinRoomSocket, handlePlay]);

  // --- STOP ---
  const handleStop = useCallback(async (track, { mode = playbackMode } = {}) => {
    if (mode === MODE_ROOM) {
      muteVolume(mode);
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [playbackMode, muteVolume]);

  // --- SEEK ---
  const seekTo = useCallback((time) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  // Sync volume to audio element
  useEffect(() => {
    audioRef.current.volume = volume / 100;
  }, [volume]);

  // --- AUDIO EVENTS ---
  useEffect(() => {
    const audio = audioRef.current;

    const onTimeUpdate = () => {
      if (Math.abs(audio.currentTime - lastTimeUiSyncRef.current) >= 0.2) {
        lastTimeUiSyncRef.current = audio.currentTime;
        setCurrentTime(audio.currentTime);
      }
    };

    const onLoadedMetadata = () => setDuration(audio.duration);

    const onEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play();
      } else {
        handleNext();
      }
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [isRepeat, handleNext]);

  // --- QUEUE API ---
  const setQueueAndPlay = useCallback(async (tracks = [], startIndex = 0) => {
    const normalized = tracks
      .map((t) => (t && t.song ? t.song : t))
      .filter(Boolean);

    setQueue(normalized);
    setPlaybackMode(MODE_PLAYLIST);

    const idx = Math.max(0, Math.min(startIndex, normalized.length - 1));
    setQueueIndex(idx);

    if (normalized[idx]) {
      await handlePlay(normalized[idx], { mode: MODE_PLAYLIST });
    }
  }, [handlePlay]);

  // --- CONTEXT VALUES ---
  const value = useMemo(() => ({
    isPlaying,
    isRepeat,
    isShuffle,
    isMutedInRoom,
    currentTrack,
    volume,
    volumeMax,
    playbackMode,
    recentTracks,
    historyRefreshToken,
    setHistoryRefreshToken,
    setVolume,
    muteVolume,
    resumeRoomPlayback,
    handlePlay,
    handleStop,
    handleRepeat,
    handleSkipBack,
    handleNext,
    handleShuffle,
    setQueueAndPlay,
    queue,
    queueIndex,
    MODE_PLAYLIST,
    MODE_GLOBAL,
    currentRoomId,
    setCurrentRoomId,
  }), [
    isPlaying,
    isRepeat,
    isShuffle,
    isMutedInRoom,
    currentTrack,
    volume,
    volumeMax,
    playbackMode,
    recentTracks,
    historyRefreshToken,
    setHistoryRefreshToken,
    setVolume,
    muteVolume,
    resumeRoomPlayback,
    handlePlay,
    handleStop,
    handleRepeat,
    handleSkipBack,
    handleNext,
    handleShuffle,
    setQueueAndPlay,
    queue,
    queueIndex,
    currentRoomId,
  ]);

  const progressValue = useMemo(() => ({
    currentTime,
    duration,
    seekTo,
  }), [currentTime, duration, seekTo]);

  return (
    <MusicContext.Provider value={value}>
      <MusicProgressContext.Provider value={progressValue}>
        {children}
      </MusicProgressContext.Provider>
    </MusicContext.Provider>
  );
};

export const useMusic = () => React.useContext(MusicContext);
export const useMusicProgress = () => React.useContext(MusicProgressContext);
