import React from 'react';
import './DisplayRooms.css';
import { useTranslation } from "react-i18next";

export default function DisplayRooms({
  name,
  cover,
  labels,
  onJoin,
  actionIcon = null,
  onAction = null,
}) {
  /* Just the default cover source */
  const DEFAULT_COVER = "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fmedia.tenor.com%2F0hjOGLFaQa0AAAAd%2Flofi-girl-lofi.gif&f=1&nofb=1&ipt=6bbbca061403b2edae1f7abfc6c83dc72c90b7e575772e929242229b663bf052";
  const { t } = useTranslation();
  return (
    <div className="card">
      <div className="card-image">
        <img
          src={cover || DEFAULT_COVER} // A default image in case the cover is null from the backend (lofi girl)
          alt={name}
        />
          {actionIcon && (
            <button
              className="card__action-btn"
              onClick={(e) => {
                e.stopPropagation();
                onAction?.();
              }}
            >
              {actionIcon}
            </button>
          )}
        <div className="card-overlay">
          <h1 className="card-title">{name}</h1>

          {/* Badges labels */}
          {labels?.length > 0 && (
            <div className="room-labels-wrapper">
              {labels.map(label => (
                <span key={label} className="room-label">{label}</span>
              ))}
            </div>
          )}

          <button
            className="join-button"
            onClick={onJoin}
          >
            {t('displayRooms.joinBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
