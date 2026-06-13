// src/services/rooms-socket.ts
//talks to server
import { io, Socket } from 'socket.io-client';
import { API_BASE_URL, getToken } from '../config/api';

// ── Tipos ──────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  userId: string | number;
  username: string;
  content: string;
  createdAt: string;
}

export interface NowPlaying {
  songId: string;
  title: string;
  artist: string;
  duration: number; // ms
}

export interface VoteOption {
  songId: string;
  votes: number;
}

export interface SyncState {
  startedAt: number;   // ms epoch — cuándo empezó la canción en el servidor
  voteOptions: VoteOption[];
}

export interface RoomSnapshot {
  channelId: string;
  title: string;
  messages: ChatMessage[];
  nowPlaying: NowPlaying | null;
  syncState: SyncState;
  activePoll: any | null;   // metadata del poll (no contiene conteos de votos)
}

export interface RoomState {
  serverNow: number;        // ms epoch — reloj del servidor
  syncState: SyncState;
  nowPlaying: NowPlaying | null;
  listeningUsers: number;
}

export interface RoomError {
  code: string;             // 'UNAUTHORIZED' | 'CHANNEL_ACCESS_DENIED' | 'INVALID_VOTE_OPTION' | ...
  message: string;
  details?: any;
}

// ── Servicio ───────────────────────────────────────────────────────────────

class RoomsSocketService {
  private socket: Socket | null = null;

  /** Inicializa el socket una sola vez. Llama esto cuando el usuario esté autenticado. */
  init(): Socket {
    const token = getToken();

    if (!token) {
      if (this.socket) {
        this.socket.disconnect();
        this.socket = null;
      }

      return this.socket as Socket;
    }

    if (this.socket) {
      if (this.socket.auth?.token !== token) {
        this.socket.auth = { token };
        if (this.socket.connected) {
          this.socket.disconnect();
          this.socket.connect();
        }
      }

      return this.socket;
    }

    this.socket = io(`${API_BASE_URL}/rooms`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      autoConnect: false,
    });

    this.socket.on('connect', () => {
    });

    this.socket.on('connect_error', (err) => {
    });

    this.socket.onAny((event, ...args) => {
    });

    this.socket.on('disconnect', (reason) => {
    });

    this.socket.connect();

    return this.socket;
  }

  /** Desconecta y limpia la instancia (usar en logout). */
  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  // ── Emitir (cliente → servidor) ──────────────────────────────────────────

  join(channelId: string) {
  if (!this.socket) {
    //console.warn("[RoomsSocket] socket not initialized, initializing now");
    this.init();
  }

  if (!this.socket) {
    //console.error("[RoomsSocket] could not initialize socket");
    return;
  }

  const emitJoin = () => {
    //console.log("[RoomsSocket EMIT] room.join", channelId);

    this.socket?.emit("room.join", { channelId }, (ack: any) => {
      //console.log("[RoomsSocket ACK] room.join", ack);
    });
  };

  if (this.socket.connected) {
    emitJoin();
  } else {
    //console.log("[RoomsSocket] waiting for connection...");

    this.socket.once("connect", () => {
      //console.log("[RoomsSocket] connected, retrying join");
      emitJoin();
    });

    this.socket.connect();
  }
}

  leave(channelId: string) {
    this.socket?.emit('room.leave', { channelId });
  }

  sendChat(channelId: string, content: string) {
    this.socket?.emit('room.chat.send', { channelId, content });
  }

  vote(channelId: string, songId: string) {
    this.socket?.emit('room.vote', { channelId, songId });
  }

  requestState(channelId: string) {
  this.socket?.emit('room.state.request', { channelId });
}

  // ── Escuchar (servidor → cliente) ────────────────────────────────────────

  /** Snapshot completo — llega una vez al hacer join (o si hubo cambios desde el HTTP). */
  onSnapshot(fn: (snap: RoomSnapshot) => void) {
    this.socket?.on('room.snapshot', fn);
  }

  /** Estado recurrente — llega cada pocos segundos con el reloj del servidor y syncState. */
  onState(fn: (state: RoomState) => void) {
    this.socket?.on('room.state', fn);
  }

  /** Mensaje de chat de otro usuario. */
  onChatMessage(fn: (msg: ChatMessage) => void) {
    this.socket?.on('room.chat.message', fn);
  }

  /** Confirmación de que TU mensaje fue recibido. */
  onChatAck(fn: (ack: any) => void) {
    this.socket?.on('room.chat.ack', fn);
  }

  /** Usuarios escuchando en este momento. */
  onPresenceUpdated(fn: (data: { channelId: string; listeningUsers: number }) => void) {
    this.socket?.on('room.presence.updated', fn);
  }

  /** Errores del servidor (acceso denegado, vote inválido, etc). */
  onError(fn: (err: RoomError) => void) {
    this.socket?.on('room.error', fn);
  }

  onReconnect(fn: () => void) {
  this.socket?.on('connect', fn); // 'connect' se dispara tanto en conexión inicial como en reconexión
}

  onPlayNewSong(fn: (data: { channelId: string; nowPlaying: any }) => void) {
    this.socket?.on('play_new_song', fn);
  }

  onNewVoteOptions(fn: (data: { channelId: string; pollId: string; endsAt: string; voteOptions: { songId: number; label: string }[] }) => void) {
    this.socket?.on('new_vote_options', fn);
  }

  // ── Limpiar listeners (importante al desmontar componentes) ──────────────

  off(event: string, fn?: (...args: any[]) => void) {
    this.socket?.off(event, fn);
  }

  requestSnapshot(channelId: string) {
  this.socket?.emit('room.snapshot.request', { channelId });
}
}

// Singleton — una sola instancia en toda la app
export default new RoomsSocketService();