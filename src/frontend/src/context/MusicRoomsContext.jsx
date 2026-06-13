import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { obtaintInvitations } from '../services/music-rooms.ts';

const MusicRoomsContext = createContext();

export function MusicRoomsProvider({ children }) {
  /*const [invites, setInvites] = useState([
    { id: 1, roomName: "Lo-fi Study", host: "amelie", labels: ["Relax"], cover: "https://i.pinimg.com/originals/c0/a2/c1/c0a2c1bbf109de83b2b474ab2795b847.gif" },
    { id: 2, roomName: "Top Hits 2026", host: "jose", labels: ["Party"], cover: "https://cdn.dribbble.com/userupload/42259831/file/original-7824f335d663467e4c7a3313f3e20cd8.gif" },
  ]);*/

  const { user } = useAuth();
  const [invites, setInvites] = useState([]);


  useEffect(() => {
    if (!user?.id) return;

    async function fetchInvites() {
      try {

        const invites = await obtaintInvitations(
          1,
          50
        );

        setInvites(invites.data);

      } catch (error) {
        console.error("Error fetching invites:", error);
      }
    }

    fetchInvites();

    const interval = setInterval(() => {
      fetchInvites();
    }, 5000);

    return () => clearInterval(interval);

  }, [user?.id]);



  return (
    <MusicRoomsContext.Provider value={{ invites, setInvites }}>
      {children}
    </MusicRoomsContext.Provider>
  );
}

export function useMusicRooms() {
  return useContext(MusicRoomsContext);
}
