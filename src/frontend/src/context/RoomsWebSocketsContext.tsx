// src/context/RoomsWebSocketsContext.tsx
//holds a single websocket connection to the server
//shares info with all the app (functions, states, renders)
import { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import RoomsSocketService, {
  RoomSnapshot,
  RoomState,
  ChatMessage,
  RoomError,
} from '@/services/rooms-socket';
import { useAuth } from '@/context/AuthContext';

//Context interface

interface RoomsContextType {
  snapshot: RoomSnapshot | null;       // estado inicial de la sala
  roomState: RoomState | null;         // estado recurrente (reloj, syncState)
  messages: ChatMessage[];             // mensajes del chat
  listeningUsers: number;              // usuarios escuchando ahora
  error: RoomError | null;             // último error recibido

  joinRoom: (channelId: string) => void;
  leaveRoom: (channelId: string) => void;
  sendChat: (channelId: string, content: string) => void;
  vote: (channelId: string, songId: string) => void;
}

const RoomsContext = createContext<RoomsContextType | undefined>(undefined);

//Provider

export function RoomsProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<RoomSnapshot | null>(null);
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [listeningUsers, setListeningUsers] = useState(0);
  const [error, setError] = useState<RoomError | null>(null);

  const { user } = useAuth();

  // save current context
  const currentChannelId = useRef<string | null>(null); //internal data that will not be shown, we use useRef instead of useState because we don't need to render the channelID on screen

  useEffect(() => {
    if (!user) {
      RoomsSocketService.disconnect();
      return;
    }

    // init socket only once the user is authenticated
    RoomsSocketService.init();

    // FIX: if socket reconnects, re-request state so UI doesn't stay stale
      RoomsSocketService.onReconnect(() => {
        if (currentChannelId.current) {
          RoomsSocketService.requestState(currentChannelId.current);
        }
      });

    // register new listeners

    RoomsSocketService.onSnapshot((snap) => {
      setSnapshot(snap);
      setMessages(snap.messages); // load previous chat messages
    });

    RoomsSocketService.onState((state) => {
      setRoomState(state);
      setSnapshot((prev) => {
        if (!prev) return prev;
        const prevStart = prev.syncState?.startedAt ?? 0;
        const newStart = state.syncState?.startedAt ?? 0;
        if (newStart < prevStart) return prev;
        return {
          ...prev,
          nowPlaying: state.nowPlaying ?? prev.nowPlaying,
          syncState: state.syncState ?? prev.syncState,
        };
      });
    });

    RoomsSocketService.onChatMessage((msg) => {
      setMessages((prev) => [...prev, msg]); // add new message
    });

    RoomsSocketService.onPresenceUpdated((data) => {
      setListeningUsers(data.listeningUsers);
    });

    RoomsSocketService.onError((err) => {
      setError(err);
      //console.error('[RoomsContext] error:', err.code, err.message);
    });

    RoomsSocketService.onPlayNewSong((data) => {
      setSnapshot((prev) => (prev ? { ...prev, nowPlaying: data.nowPlaying } : prev));
      setRoomState((prev) => (prev ? { ...prev, nowPlaying: data.nowPlaying } : prev));
    });

    RoomsSocketService.onNewVoteOptions((data) => {
      const voteOptions = data.voteOptions.map((v) => ({ songId: v.songId, votes: 0 }));
      const activePoll = {
        pollId: data.pollId,
        endsAt: data.endsAt,
        status: 'active' as const,
        totalVotes: 0,
        options: data.voteOptions,
      };

      setSnapshot((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          activePoll,
          syncState: prev.syncState
            ? { ...prev.syncState, voteOptions }
            : prev.syncState,
        };
      });

      setRoomState((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          syncState: prev.syncState
            ? { ...prev.syncState, voteOptions }
            : prev.syncState,
        };
      });
    });

    // clean the socket (off is just to disconnect a single user, not all of them)
    return () => {
      RoomsSocketService.off('room.snapshot');
      RoomsSocketService.off('room.state');
      RoomsSocketService.off('room.chat.message');
      RoomsSocketService.off('room.presence.updated');
      RoomsSocketService.off('room.error');
      RoomsSocketService.off('play_new_song');
      RoomsSocketService.off('new_vote_options');
    };
  }, [user]); // re-runs when auth state changes: inits socket on login, disconnects on logout IMP: habría que llamar a onSnapshot no solo cuando el usuario hace join la primera vez, sino siempre que se une a la room

  //actions that we can send to the backend
  const joinRoom = (channelId: string) => {
  currentChannelId.current = channelId;

  setSnapshot(null);
  setRoomState(null);
  setMessages([]);
  setError(null);

  RoomsSocketService.join(channelId);

  setTimeout(() => {
    RoomsSocketService.requestSnapshot(channelId);
    RoomsSocketService.requestState(channelId);
  }, 300);
};

  const leaveRoom = (channelId: string) => {
    RoomsSocketService.leave(channelId);
    currentChannelId.current = null;
    // Limpiamos el estado al salir
    setSnapshot(null); //IMP quitar esto porque ya se hace en joinRoom
    setRoomState(null);
    setMessages([]);
  };

  const sendChat = (channelId: string, content: string) => {
    RoomsSocketService.sendChat(channelId, content);
  };

  const vote = (channelId: string, songId: string) => {
    RoomsSocketService.vote(channelId, songId);
  };

  return (
    <RoomsContext.Provider value={{
      snapshot,
      roomState,
      messages,
      listeningUsers,
      error,
      joinRoom,
      leaveRoom,
      sendChat,
      vote,
    }}>
      {children}
    </RoomsContext.Provider>
  );
}

//Hook
export function useRooms() {
  const ctx = useContext(RoomsContext);
  if (!ctx) throw new Error('useRooms must be used inside of RoomsProvider');
  return ctx;
}
