import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from "./context/AuthContext";
import { FavoritesProvider } from "./context/FavoritesContext";
import { FriendsProvider } from "@/context/FriendsContext";
import { MusicRoomsProvider } from "@/context/MusicRoomsContext";
import { MusicProvider } from "@/context/MusicContext";
import { RoomsProvider } from "@/context/RoomsWebSocketsContext";
import App from '@/App.jsx'
import '@/styles/index.css'
import '@/i18n/i18n.js'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <RoomsProvider>
        <MusicProvider>
          <MusicRoomsProvider>
            <FriendsProvider>
              <FavoritesProvider>
                <App />
              </FavoritesProvider>
            </FriendsProvider>
          </MusicRoomsProvider>
        </MusicProvider>
      </RoomsProvider>
    </AuthProvider>
  </BrowserRouter>,
)