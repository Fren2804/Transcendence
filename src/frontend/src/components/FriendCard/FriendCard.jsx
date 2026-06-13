import React from 'react';
import './FriendCard.css';
import Avatar from "@/components/Profile/Avatar/Avatar";
import { useTranslation } from "react-i18next";
import { XIcon } from "@/assets/icons";

export default function FriendCard({
  avatarUrl,
  username,
  status = "offline",
  onAccept,
  onDelete,
  onViewProfile,
  onReject,
}) {
    const { t } = useTranslation();


  const labels = {
    online: t("friendsPage.friendCard.labels.online"),
    offline: t("friendsPage.friendCard.labels.offline"),
    sent: t("friendsPage.friendCard.labels.sent"),
    received: t("friendsPage.friendCard.labels.received"),
  };

  const statusLabel = labels[status];
  const isAccepted = status === "online" || status === "offline";

  const handleCardClick = () => {
    if (onViewProfile) {
      onViewProfile();
    }
  };

  const handleActionClick = (e, action) => {
    e.stopPropagation();
    action?.();
  };

  return (
    <div
      className={`friend-card`}
      onClick={handleCardClick}
    >
      <div className="friend-info">
        <Avatar
          src={avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${username}`}
          alt={`${username}'s avatar`}
          size={40}
          status={status}
        />

        <div className="text_info">
          <span className="username">{username}</span>
          <span className={`status-label status-label--${status}`}>
            {statusLabel}
          </span>
        </div>
      </div>

      <div className="card-actions">
        {status === "received" && (
          <>
            <button
              className="accept-btn"
              onClick={(e) => handleActionClick(e, onAccept)}
            >
              {t("friendsPage.friendCard.button.accept")}
            </button>

            <button
              className="delete-btn"
              onClick={(e) => handleActionClick(e, onReject)}
            >
              <XIcon size={24} />
            </button>
          </>
        )}
        {isAccepted && (
          <button className="delete-btn" onClick={(e) => handleActionClick(e, onDelete)}>
            <XIcon size={24} />
          </button>
        )}
      </div>
    </div>
  );
}
