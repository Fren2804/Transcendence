import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getMe } from "@/services/user";
import { getFavoritePlaylist } from "@/services/playlists";
import { socket } from "@/services/socket";

interface User {
  id: number | string;
  email: string;
  username: string;
  bio: string;
  firstName: string;
  birthDate: string;
  lastName: string;
  avatarKey?: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  favoritePlaylistId: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favoritePlaylistId, setFavoritePlaylistId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for token and fetch user on mount
  useEffect(() => {
    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;

    if (hash) {
      const params = new URLSearchParams(hash);
      const oauthToken = params.get('oauth_token');

      if (oauthToken) {
        localStorage.setItem('token', oauthToken);
        window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      }
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    getMe(token ?? undefined)
      .then(data => {

        setUser(data);

        socket.auth = {
          userId: data.id,
        };

        socket.connect();
      })
      .catch(() => {
        if (token)
          localStorage.removeItem("token");

        setUser(null);
      })
      .finally(() => setLoading(false));

  }, []);

  // Fetch favorite playlist ID when user is known
  useEffect(() => {
    if (!user?.id) {
      setFavoritePlaylistId(null);
      return;
    }

    getFavoritePlaylist()
      .then(data => {
        const playlistId = data?.meta?.playlistId;
        setFavoritePlaylistId(playlistId || null);
      })
      .catch(err => {
        console.error("Failed to fetch favorite playlist:", err);
        setFavoritePlaylistId(null);
      });
  }, [user?.id]);

  const login = (userData: User, token: string) => {
    if (token) {
      localStorage.setItem("token", token);
      socket.auth = {
        userId: userData.id,
      };
      socket.connect();
    }
    else
      localStorage.removeItem("token");

    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    socket.disconnect();
    setUser(null);
    setFavoritePlaylistId(null);
  };

  return (
    <AuthContext.Provider value={{ user, favoritePlaylistId, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx)
    throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
