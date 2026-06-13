import { useMusic } from '@/context/MusicContext';
import { MODE_GLOBAL, MODE_PLAYLIST, MODE_ROOM } from '@/context/music.constants';
import { PlayIcon, PauseIcon } from "@/assets/icons";

export function ButtonPlay({
  track,
  variant = MODE_GLOBAL,
  playlistTracks = null,
  playlistIndex = null,
  size = 24,
  className = "",
  icon1 = null,
  icon2 = null,
  useRoomIcons = false,
}) {
  const {
    currentTrack,
    isPlaying,
    isMutedInRoom,
    handlePlay,
    handleStop,
    setQueueAndPlay,
    muteVolume,
    resumeRoomPlayback,
    playbackMode,
  } = useMusic();

  const isCurrent = currentTrack?.id === track.id;
  const isRoomIconMode = playbackMode === MODE_ROOM && useRoomIcons;
  const isCurrentAndPlaying = isCurrent && isPlaying && !isRoomIconMode;

  const icon = isRoomIconMode
    ? (isMutedInRoom
      ? (icon1 || <PlayIcon size={size} className="play-icon" />)
      : (icon2 || <PauseIcon size={size} className="play-icon" />))
    : (isCurrentAndPlaying
      ? (icon2 || <PauseIcon size={size} className="play-icon" />)
      : (icon1 || <PlayIcon size={size} className="play-icon" />));

  const onClick = (event) => {
    event.stopPropagation();

    if (isRoomIconMode) {
      if (isMutedInRoom) {
        resumeRoomPlayback();
      } else {
        muteVolume();
      }
      return;
    }

    if (isCurrentAndPlaying && playbackMode === variant) {
      handleStop(track, { mode: variant });
      return;
    }

    if (
      variant === MODE_PLAYLIST &&
      Array.isArray(playlistTracks) &&
      Number.isInteger(playlistIndex)
    ) {
      setQueueAndPlay(playlistTracks, playlistIndex);
      return;
    }

    handlePlay(track, {
      mode: variant,
    });
  };

  return (
    <button type="button" className={className} onClick={onClick}>
      {icon}
    </button>
  );
}

export default ButtonPlay;
