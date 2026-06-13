import { ImageWithFallback } from "../ImageWithFallback/ImageWithFallback";
import "./MediaCard.css";

const MediaCard = ({
  image = "",
  title = "",
  genre = "",
  author = "",
  actionIcon = null,
  onAction = () => {},
  onClick = () => {},
  overlay = null,
  children = null,
}) => {
  return (
    <div className="media-card" onClick={onClick}>
      <div className="media-card__image-container">
        <ImageWithFallback
          src={image}
          alt={title}
          className="media-card__image"
        />

        {overlay && (
          <div className="media-card__overlay">
            {overlay}
          </div>
        )}

        {genre && <div className="media-card__genre">{genre}</div>}

        {actionIcon && (
          <button
            className="media-card__action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onAction?.();
            }}
          >
            {actionIcon}
          </button>
        )}
      </div>

      {title && <h3 className="media-card__title">{title}</h3>}
      {author && <p className="media-card__subtitle">{author}</p>}
      {children}
    </div>
  );
};

export default MediaCard;
