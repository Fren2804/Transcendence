import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ROUTES } from '@/config/routes';
import { useTranslation } from 'react-i18next';
import { HeartIcon, UserIcon } from "@/assets/icons";
import SearchBar from "@/components/SearchBar/SearchBar";
import { useLocation, useNavigate, generatePath } from 'react-router-dom';
import "./TopBar.css";
import Avatar from "@/components/Profile/Avatar/Avatar";

export default function TopBar({ searchQuery, setSearchQuery }) {
  const { user, favoritePlaylistId } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const isLoggedIn = !!user;
  const picture = user?.avatarUrl || user?.avatarKey || "https://ft-transcendence.6006de347e1f7c4ac36505f83…s=host&x-amz-checksum-mode=ENABLED&x-id=GetObject";
  const username = user?.username || t("home.topBar.guest");

  return (
    <header className="topbar">

        <Link className="mobile-only"
          to={favoritePlaylistId ? generatePath(ROUTES.DETAIL_PLAYLIST_ID, { playlistId: favoritePlaylistId }) : ROUTES.HOME}>
          <HeartIcon className="topbar__profile-fav">
          </HeartIcon>
        </Link>

      <div className="topbar__left">

        <SearchBar
          value={searchQuery}
          onFocus={() => {
            if (location.pathname !== ROUTES.DISCOVER) {
              navigate(ROUTES.DISCOVER);
            }
          }}
          onChange={(value) => {
            setSearchQuery(value);
            if (location.pathname !== ROUTES.DISCOVER) {
              navigate(ROUTES.DISCOVER);
            }
          }}
        />
      </div>

      <div className="topbar__right">

        <div className="topbar__divider desktop-only" />
        <Link to={ROUTES.PROFILE}>
          <div className="topbar__profile">
            <div className="topbar__profile-info desktop-only">
              <p className="topbar__profile-name">{username}</p>
            </div>

            {!isLoggedIn ? (
              <div className="topbar__profile-avatar">
                <UserIcon className="topbar__icon" />
              </div>
            ) : (
              <div className="topbar__profile-avatar-User">
                <Avatar
                  src={picture}
                  size={40}
                />
              </div>
            )}
          </div>
        </Link>
      </div>
    </header>
  );
}
