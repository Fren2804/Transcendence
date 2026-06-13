import React from "react";
import {
  SkipBackIcon,
  SkipForwardIcon,
  RepeatIcon,
  ShuffleIcon,
  Volume2Icon,
  VolumeOffIcon,
  PlayIcon,
  PauseIcon,
} from "@/assets/icons";
import { useMusic, useMusicProgress } from "@/context/MusicContext";
import { MODE_ROOM, MODE_GLOBAL, normalizeTrack } from "@/context/music.constants";
import { VolumeSlider } from "./VolumeSlider";
import { ProgressBar } from "./ProgressBar";
import ButtonPlay from "../ButtonMusic/ButtonPlay";
import { ImageWithFallback } from "../ImageWithFallback/ImageWithFallback";
import { ButtonPlaylistLike } from "../ButtonMusic/ButtonPlaylistLike";
import { useSongFavorite } from "@/hooks/useSongFavorite";

import "./MusicPlayer.css";

export const MusicPlayer = ({ track }) => {
  const {
    handleSkipBack, // SkipBackButton
    isRepeat, handleRepeat, //RepeatButton
    handleNext, // SkipNextButton
    isShuffle, handleShuffle, // ShuffleButton
    playbackMode,
  } = useMusic();

  const { isLiked, toggleFavorite } = useSongFavorite(track?.id);

  const { currentTime, duration, seekTo } = useMusicProgress();

  if (!track)
    return null;

  const normalizedTrack = normalizeTrack(track);
  const isRoomMode = playbackMode === MODE_ROOM;

  const repeatIcon = isRepeat ? (
    <RepeatIcon size={18} className="play-icon" color="var(--color-indigo-400)" />
  ) : (
    <RepeatIcon size={18} className="play-icon" />
  );

  const shuffleIcon = isShuffle ? (
    <ShuffleIcon size={18} className="play-icon" color="var(--color-indigo-400)" />
  ) : (
    <ShuffleIcon size={18} className="play-icon" />
  );

  return (
    <div className="player">
      {/* LEFT — Current Track */}
      <div className="player-section left">
        <div className="track-cover">
          <ImageWithFallback
            src={normalizedTrack.coverUrl}
            alt={normalizedTrack.title}
            className="track-cover-image"
          />
          <div className="track-hover" />
        </div>

        <div className="track-info">
          <h4>{normalizedTrack.title}</h4>
          <p>{normalizedTrack.artist?.name ?? ''}</p>
        </div>
      </div>

      {/* CENTER — Controls */}
      <div className="player-section center">
        <div className="controls">
          {playbackMode != MODE_ROOM && (
            <button className="icon-btn btn-shuffle" onClick={handleShuffle}>
              {shuffleIcon}
            </button>
          )}
          {playbackMode != MODE_ROOM && (
            <button className="icon-btn" onClick={handleSkipBack}>
              <SkipBackIcon size={24} />
            </button>
          )}
          <ButtonPlay
            track={track}
            variant={playbackMode}
            size={32}
            className="icon-btn"
            icon1={isRoomMode ? <VolumeOffIcon size={32} /> : <PlayIcon size={32} className="play-icon" />}
            icon2={isRoomMode ? <Volume2Icon size={32} /> : <PauseIcon size={32} className="play-icon" />}
            useRoomIcons={isRoomMode}
          />
          {playbackMode != MODE_ROOM && (
            <button className="icon-btn" onClick={handleNext}>
              <SkipForwardIcon size={24} />
            </button>
          )}
            {playbackMode != MODE_ROOM && (
              <button className="icon-btn btn-repeat" onClick={handleRepeat}>
                {repeatIcon}
              </button>
            )}

        </div>

        {/* CENTER - Time ProgressBar Music */}
        <ProgressBar
          currentTime={currentTime}
          duration={duration}
          onChange={seekTo}
          mode={playbackMode}
        />
      </div>

      <div className="right_all">
        {/* Heart button para favoritos */}
        <ButtonPlaylistLike
          size={20}
          className="heartButton heartButton--favorite"
          onAction={toggleFavorite}
          isFavoritePage={true}
          liked={isLiked}
        />

        {/* RIGHT — Volume & Extras */}
        <div className="player-section right">
          <VolumeSlider />
        </div>
      </div>
    </div>
  );
};
