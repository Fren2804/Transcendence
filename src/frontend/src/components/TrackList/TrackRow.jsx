import "./Tracks.css";
import { useEffect, useState } from "react";
import { ButtonPlay } from '@/components/ButtonMusic/ButtonPlay';
import { ButtonPlaylistLike } from "../ButtonMusic/ButtonPlaylistLike";
import { ImageWithFallback } from "../ImageWithFallback/ImageWithFallback";
import { useSongFavorite } from "@/hooks/useSongFavorite";
import { MODE_PLAYLIST } from '@/context/music.constants';

export default function TrackRow({
  track,
  playlistTracks,
  playlistIndex,
  isSelected,
  isRemoving,
  onSelect,
  onRemove,
  isFavoritePage
}) {
  const { isLiked } = useSongFavorite(track?.song?.id);

  const handleRemove = async () => {
    await onRemove?.(track);
  };

  return (
    <div
      className={`TrackRow ${isSelected ? "is-selected" : ""} ${isRemoving ? "is-removing" : ""}`}
      onClick={() => onSelect(track)}
    >
      <div className="track-image-container">
        <ImageWithFallback
          src={track.song.coverUrl}
          alt={track.song.title}
          className="track-image"
        />

        <div className="play-overlay">
          <ButtonPlay
            track={track.song}
            variant={MODE_PLAYLIST}
            playlistTracks={playlistTracks}
            playlistIndex={playlistIndex}
            size={24}
            className="icon-btn"
          />
        </div>
      </div>

      <div>
        <p className="track-title">{track.song.title}</p>
        <p>{track.song.artist.name}</p>
        <p className="track-duration">{formatDuration(track.song.duration)}</p>
      </div>

      <ButtonPlaylistLike
        className={isFavoritePage ? "heartButton heartButton--favorite" : "heartButton heartButton--remove"}
        onAction={handleRemove}
        isFavoritePage={isFavoritePage}
        liked={isLiked}
      />
    </div>
  );
}

function formatDuration(sec) {
  if (sec == null) return "";
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}
