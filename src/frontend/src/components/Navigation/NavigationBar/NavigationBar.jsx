import NavButton from "@/components/Navigation/NavButton/NavButton";
import "@/components/Navigation/NavigationBar/NavigationBar.css";
import Logo from  "@/components/Navigation/NavigationBar/Logo";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/config/routes.js";
import { generatePath } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useFriends } from "@/context/FriendsContext";
import { useMusicRooms } from "@/context/MusicRoomsContext";

import { HomeIcon, CompassIcon, UsersIcon, LibraryIcon, HeartIcon, GlobeIcon} from "@/assets/icons";

export default function NavigationBar() {
  const { t } = useTranslation();
  const { favoritePlaylistId } = useAuth();
  const {pending} = useFriends();
  const hasIncomingInvites = pending.some(p => p.requestType === "received"); //.some returns true if at least one element in the array matches the condition

  const { invites } = useMusicRooms();
  const hasRoomInvites = invites.length > 0;

  const navItems = [
    {
      id: 'home',
      label: t('home.navigationBar.home.label'),
      icon: HomeIcon,
      path: ROUTES.HOME,
    },
    {
      id: 'discover',
      label: t('home.navigationBar.discover.label'),
      icon: CompassIcon,
      path: ROUTES.DISCOVER,
    },
    {
      id: 'friends',
      label: t('home.navigationBar.friends.label'),
      icon: UsersIcon,
      path: ROUTES.FRIENDS,
      showDot: hasIncomingInvites,
    },
  ];

  const navItems2 = [
    {
      id: 'yourCollection',
      label: t('home.navigationBar.yourCollection.label'),
      icon: LibraryIcon,
      path: ROUTES.COLLECTION,
    },
    {
      id: 'likedTacks',
      label: t('home.navigationBar.likedTracks.label'),
      icon: HeartIcon,
      path: favoritePlaylistId ? generatePath(ROUTES.DETAIL_PLAYLIST_ID, { playlistId: favoritePlaylistId }) : ROUTES.HOME,
    },
    {
      id: 'musicRooms',
      label: t('home.navigationBar.musicRooms.label'),
      icon: GlobeIcon,
      path: ROUTES.MUSICROOMS,
      showDot: hasRoomInvites,
    },
  ];

  return (
    <nav className="navigation-bar">
      <div className="navigation-bar__container">
        <div className="navigation-bar__nav">
          <Logo />
          <small className="navigation-bar__title">{t('home.navigationBar.title_1')}</small>
          {navItems.map((item) => (
            <NavButton
              key={item.id}
              icon={item.icon}
              label={item.label}
              path={item.path}
              id={item.id}
              showDot={item.showDot}
            />
          ))}
          <small className="navigation-bar__title">{t('home.navigationBar.title_2')}</small>
          {navItems2.map((item) => (
            <NavButton
              key={item.id}
              icon={item.icon}
              label={item.label}
              path={item.path}
              id={item.id}
              showDot={item.showDot}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}
