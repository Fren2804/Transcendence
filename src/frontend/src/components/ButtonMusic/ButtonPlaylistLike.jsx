import { useState, useEffect } from "react";
import { HeartIcon, XIcon } from "@/assets/icons";
import "./ButtonPlaylistLike.css";

export function ButtonPlaylistLike({
  size = 24,
  onAction,
  isFavoritePage,
  liked = false,
  className = ''
}) {
  const [localLiked, setLocalLiked] = useState(liked);

  useEffect(() => {
    setLocalLiked(liked);
  }, [liked]);

  function handleClick(e) {
    e.stopPropagation();
    const newValue = !localLiked;
    setLocalLiked(newValue);

    if (onAction) {
      onAction(newValue);
    }
  }
  return (
    <button
      className={`${className} ${isFavoritePage ? "heartButton heartButton--favorite" : "heartButton heartButton--remove"}`.trim()}
      onClick={handleClick}
    >
      {isFavoritePage ? (
        <HeartIcon
          size={size}
          className={localLiked ? "heart-icon heart-icon--liked" : "heart-icon"}
        />
      ) : (
        <XIcon
          size={size}
          className={localLiked ? "x-icon x-icon--liked" : "x-icon"}
        />
      )}
    </button>
  );
}
