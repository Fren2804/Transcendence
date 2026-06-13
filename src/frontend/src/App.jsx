import '@/App.css'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/config/routes'

// Context
import { useMusic } from '@/context/MusicContext';
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

// Components
import NavigationBar from '@/components/Navigation/NavigationBar/NavigationBar'
import TopBar from "@/components/TopBar/TopBar";
import { MusicPlayer } from '@/components/MusicPlayer/MusicPlayer';
// Routes helpers
import ProtectedRoute from "@/config/ProtectedRoute";
import AuthRedirectRoute from "@/config/AuthRedirectRoute"

// Pages
import Home from '@/pages/HomePage'
import Discover from '@/pages/DiscoverPage/DiscoverPage'
import Friends from '@/pages/FriendsPage/FriendsPage'
import Collection from './pages/CollectionsPage/CollectionsPage';
import DetailPlaylist from './pages/DetailPlaylist';
import MusicRooms from './pages/MusicRoomsPage/MusicRoomsPage';
import Profile from './pages/ProfilePage/ProfilePage';
import Auth from './pages/AuthPage/AuthPage';
import EditProfile from './pages/EditProfilePage/EditProfilePage';
import RoomInterface from './pages/MusicRoomsPage/RoomInterface';
import PrivacyPage from './pages/PrivacyPage/PrivacyPage';

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { currentTrack } = useMusic();
  const { user, loading } = useAuth();

  const isAuthPage = location.pathname === ROUTES.AUTH;
  const shouldShowPlayer = !isAuthPage  && !loading && currentTrack && user; // only show player if user is authenticated and not on auth page

  // redirect to home after login to show the top bar and navigation
  const handleLogin = () => {
    navigate(ROUTES.HOME);
  };

  return (
    <div className={`app-layout ${shouldShowPlayer ? "app-layout--with-player" : ""}`}>
      {!isAuthPage && user && <NavigationBar />}
      <div
        className={`app__content ${isAuthPage ? "app__content--auth" : ""} ${shouldShowPlayer ? "with-player" : ""}`}
      >
        {!isAuthPage && user && (<TopBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />)}
        <Routes>
          <Route path={ROUTES.AUTH} element={<AuthRedirectRoute><Auth onLogin={handleLogin} /></AuthRedirectRoute>} />
          <Route path={ROUTES.HOME} element={<ProtectedRoute><Home/></ProtectedRoute>} />
          <Route path={ROUTES.DISCOVER} element={<ProtectedRoute><Discover searchQuery={searchQuery} /></ProtectedRoute>} />
          <Route path={ROUTES.FRIENDS} element={<ProtectedRoute><Friends /></ProtectedRoute>} />
          <Route path={ROUTES.COLLECTION} element={<ProtectedRoute><Collection /></ProtectedRoute>} />
          <Route path={ROUTES.DETAIL_PLAYLIST_ID} element={<ProtectedRoute><DetailPlaylist /></ProtectedRoute>} />
          <Route path={ROUTES.MUSICROOMS} element={<ProtectedRoute><MusicRooms /></ProtectedRoute>} /> {/*protected route means that the user cannot access unless he has already authenticated*/}
          <Route path={ROUTES.DETAIL_MUSICROOMS_ID} element={<ProtectedRoute><RoomInterface /></ProtectedRoute>} />
          <Route path={ROUTES.PROFILE} element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path={ROUTES.PROFILE_ID} element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path={ROUTES.EDIT_PROFILE} element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path={ROUTES.PRIVACY} element={<PrivacyPage />} />
        </Routes>
      </div>
      {shouldShowPlayer && <MusicPlayer track={currentTrack} />}
    </div>
  )
}

export default App
