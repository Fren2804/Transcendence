import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { useRooms } from '@/context/RoomsWebSocketsContext';
import { useMusic, useMusicProgress } from '@/context/MusicContext';
import { MODE_ROOM, MODE_GLOBAL } from '@/context/music.constants.js';
import { ROUTES } from '@/config/routes';
import PlaylistHeader from "@/components/PlaylistHeader/PlaylistHeader";
import {
  getRoomMemberStatus,
  updateRoomMetadata,
  getUserByUsername,
  kickUserFromRoom,
  deleteRoom,
  getCurrentUser,
  getAllUsers,
  getUserChannels,
  getInvitationsReceived,
  createInvitation,
  GetAllRooms,
  getInvitationsReceivedByUser,
} from '@/services/music-rooms.ts';

const SONG_DURATION = 30;
const DEFAULT_COVER = 'https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fmedia.tenor.com%2F0hjOGLFaQa0AAAAd%2Flofi-girl-lofi.gif&f=1&nofb=1&ipt=6bbbca061403b2edae1f7abfc6c83dc72c90b7e575772e929242229b663bf052';

const getNowPlayingId = (nowPlaying) => nowPlaying?.id ?? nowPlaying?.songId ?? null;

const toRoomTrack = (nowPlaying) => {
  if (!nowPlaying) return null;
  const id = getNowPlayingId(nowPlaying);
  if (!id) return null;
  return {
    id,
    title: nowPlaying.title,
    artist: { name: typeof nowPlaying.artist === 'string' ? nowPlaying.artist : nowPlaying.artist?.name ?? '' },
    signedSongUrl: nowPlaying.signedSongUrl,
    songKey: nowPlaying.songKey,
    coverUrl: nowPlaying.signedCoverUrl,
    duration: nowPlaying.duration,
  };
};

const mergeRoomData = (roomState, snapshot) => {
  if (!snapshot && !roomState) return null;

  const roomStart = roomState?.syncState?.startedAt ?? 0;
  const snapStart = snapshot?.syncState?.startedAt ?? 0;
  const syncState = roomStart >= snapStart
    ? (roomState?.syncState ?? snapshot?.syncState ?? null)
    : (snapshot?.syncState ?? roomState?.syncState ?? null);

  const roomNp = roomState?.nowPlaying;
  const snapNp = snapshot?.nowPlaying;
  let nowPlaying = roomNp ?? snapNp ?? null;
  if (roomNp && snapNp) {
    nowPlaying = roomStart >= snapStart ? roomNp : snapNp;
  }

  return {
    nowPlaying,
    syncState,
    activePoll: snapshot?.activePoll ?? null,
    serverNow: roomState?.serverNow,
  };
};

export function useRoom() {
  const { musicroomsId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { t } = useTranslation();
  const { joinRoom, leaveRoom, roomState, messages: rawMessages, sendChat, vote, snapshot } = useRooms();
  const { seekTo } = useMusicProgress();
  const { handlePlay, isPlaying, setCurrentRoomId, currentTrack, playbackMode } = useMusic();

  // ─── Room data ────────────────────────────────────────────────────────────
  const [roomData, setRoomData] = useState(state?.room ?? null);
  const [roomName, setRoomName] = useState(state?.room?.name ?? '');
  const [roomCover, setRoomCover] = useState(state?.room?.cover || state?.room?.coverUrl || DEFAULT_COVER);

  useEffect(() => {
    if (!musicroomsId) return;
    GetAllRooms().then((rooms) => {
      const found = rooms.find((r) => r.channelId == musicroomsId || r.id == musicroomsId);
      if (found) {
        const mapped = { id: found.channelId, name: found.title, cover: found.signedFrontImageUrl, ...found };
        setRoomData(mapped);
        setRoomName(mapped.name);
        setRoomCover(mapped.cover || DEFAULT_COVER);
      } else {
        navigate(ROUTES.MUSICROOMS);
      }
    });
  }, [musicroomsId]);

  // ─── Host / member state ──────────────────────────────────────────────────
  const [pendingName, setPendingName] = useState('');
  const [pendingImageFile, setPendingImageFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [memberStatus, setMemberStatus] = useState(null);
  const [isHost, setIsHost] = useState(false);

  // ─── Users ────────────────────────────────────────────────────────────────
  const [allUsers, setAllUsers] = useState([]);
  const [roomInviteQuery, setRoomInviteQuery] = useState('');
  const [mutedUsers, setMutedUsers] = useState(new Set());
  const [muteInput, setMuteInput] = useState('');

  // ─── Chat ─────────────────────────────────────────────────────────────────
  const [newMessage, setNewMessage] = useState('');

  // ─── Voting ───────────────────────────────────────────────────────────────
  const [timeLeft, setTimeLeft] = useState(SONG_DURATION);
  const [votingOpen, setVotingOpen] = useState(true);
  const [userVotedId, setUserVotedId] = useState(null);
  const [roundSongs, setRoundSongs] = useState([]);
  const activePollIdRef = useRef(null);
  const wasPlayingRef = useRef(false);
  const prevNowPlayingIdRef = useRef(null);
  const prevRoomIdRef = useRef(null);

  const currentRoomData = useMemo(
    () => mergeRoomData(roomState, snapshot),
    [roomState, snapshot],
  );

  const getVoteStorageKey = (roomId, nowPlaying) => {
    const nowPlayingId = getNowPlayingId(nowPlaying);
    return roomId && nowPlayingId ? `vote_${roomId}_${nowPlayingId}` : null;
  };

  // ─── Memoized derived state ───────────────────────────────────────────────


  /*const currentTrack = useMemo(() => {
    const np = currentRoomData?.nowPlaying;
    if (!np) return null;
    return {
      id: np.id,
      title: np.title,
      artist: { name: np.artist },
      coverUrl: np.signedCoverUrl,
      songUrl: np.signedSongUrl,
      duration: np.duration,
    };
  }, [currentRoomData?.nowPlaying?.id]);*/

  const messages = useMemo(() =>
    rawMessages.map((m) => ({ id: m.id, user: m.username, text: m.content })),
  [rawMessages]);

  // ─── Effects ──────────────────────────────────────────────────────────────

  useEffect(() => {
    setPendingName(roomData?.name ?? '');
  }, [roomData]);

  useEffect(() => {
    if (!roomData?.id) return;
    async function initRoom() {
      const [users, u, status] = await Promise.all([
        getAllUsers(),
        getCurrentUser(),
        getRoomMemberStatus(roomData.id),
      ]);
      setAllUsers(users);
      setCurrentUser(u);
      if (status.isAdmin) setIsHost(true);
      setMemberStatus(status);
    }
    // Join the room via WebSocket to sync votes, chat, etc.
    // Wait a bit for socket to be ready
    const timer = setTimeout(() => {
      joinRoom(roomData.id);
    }, 100);
    initRoom();
    return () => clearTimeout(timer);
  }, [roomData?.id]);

  // Room existence polling
  useEffect(() => {
    if (!roomData?.id) return;

    const interval = setInterval(async () => {
      try {
        const rooms = await GetAllRooms();

        const room = rooms.find(
          (r) => r.channelId === roomData.id || r.id === roomData.id
        );

        if (!room) {
		console.warn("leaving room");
          clearInterval(interval);
          handleLeaveRoom();
          return;
        }

        setRoomName(room.title ?? room.name);
        if (room.signedFrontImageUrl || room.cover || room.coverKey) {
          setRoomCover(room.signedFrontImageUrl ?? room.cover ?? room.coverKey);
        }

        const status = await getRoomMemberStatus(roomData.id);

        //console.log("Status de miembro:", status);

        if (!status.isMember) {
          clearInterval(interval);
          handleLeaveRoom();
        }
      } catch (err) {
        console.error("Room polling error:", err);
        clearInterval(interval);
        handleLeaveRoom();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [roomData?.id]);

  // Restore vote on enter/refresh; reset only when the playing song actually changes
  useEffect(() => {
    const currentId = getNowPlayingId(currentRoomData?.nowPlaying);
    if (!currentId || !roomData?.id) return;

    const roomId = roomData.id;

    if (prevRoomIdRef.current !== roomId) {
      prevRoomIdRef.current = roomId;
      prevNowPlayingIdRef.current = null;
    }

    const prevId = prevNowPlayingIdRef.current;
    const voteKey = getVoteStorageKey(roomId, currentRoomData.nowPlaying);

    if (prevId === null) {
      const saved = sessionStorage.getItem(voteKey);
      if (saved) setUserVotedId(parseInt(saved, 10));
      setVotingOpen(true);
      setTimeLeft(currentRoomData.nowPlaying.duration ?? SONG_DURATION);
      prevNowPlayingIdRef.current = currentId;
      return;
    }

    if (prevId !== currentId) {
      sessionStorage.removeItem(getVoteStorageKey(roomId, { id: prevId }));
      setUserVotedId(null);
      setVotingOpen(true);
      setTimeLeft(currentRoomData.nowPlaying.duration ?? SONG_DURATION);
      prevNowPlayingIdRef.current = currentId;
    }
  }, [currentRoomData?.nowPlaying, roomData?.id]);

  // Sync playback position on resume
  useEffect(() => {
    if (isPlaying && !wasPlayingRef.current && roomState?.syncState?.startedAt) {
      const elapsed = (Date.now() - roomState.syncState.startedAt) / 1000;
      seekTo(Math.max(0, elapsed));
    }
    wasPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Build round songs from server state
  useEffect(() => {
    const activePoll = currentRoomData?.activePoll;
    const voteOptions = currentRoomData?.syncState?.voteOptions;
    if (!Array.isArray(voteOptions)) return;

    const options = Array.isArray(activePoll?.options)
      ? activePoll.options
      : voteOptions.map((v) => ({
          songId: v.songId,
          label: `Song ${v.songId}`,
        }));

    const safePollId = activePoll?.pollId ?? voteOptions.map((v) => v.songId).join('-');
    const isNewPoll = safePollId !== activePollIdRef.current;
    if (isNewPoll) activePollIdRef.current = safePollId;

    setRoundSongs((prev) => {
      const songsFromServer = options.map((option) => {
        const voteInfo = voteOptions.find((v) => v.songId === option.songId);
        return {
          id: option.songId,
          title: option.label,
          artist: '',
          votes: voteInfo?.votes ?? 0,
          userVoted: option.songId === userVotedId,
        };
      });

      if (prev.length === 0 || isNewPoll) return songsFromServer;

      return prev.map((song) => {
        const serverSong = songsFromServer.find((s) => s.id === song.id);
        if (!serverSong) return song;
        return { ...serverSong, userVoted: serverSong.id === userVotedId };
      });
    });
  }, [currentRoomData, userVotedId]);

  // Sync timer from server
  useEffect(() => {
    if (!roomState?.syncState?.startedAt || !roomState?.serverNow) return;
    const songDuration = currentRoomData?.nowPlaying?.duration ?? SONG_DURATION;
    const drift = Date.now() - roomState.serverNow;
    const elapsed = (Date.now() - drift - roomState.syncState.startedAt) / 1000;
    const remaining = Math.max(0, songDuration - elapsed);
    seekTo(elapsed);
    setTimeLeft(Math.floor(remaining));
    if (remaining <= 10) setVotingOpen(false);
  }, [roomState]);

  // Local countdown between server updates
  useEffect(() => {
    if (timeLeft <= 0 || !votingOpen) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 10) setVotingOpen(false);
        return Math.max(0, next);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft, votingOpen]);

  const nowPlayingId = getNowPlayingId(currentRoomData?.nowPlaying);

  // Start playing when nowPlaying changes
  useEffect(() => {
    const track = toRoomTrack(currentRoomData?.nowPlaying);
    if (!track) return;
    handlePlay(track, { mode: MODE_ROOM, roomId: roomData.id });
  }, [nowPlayingId, roomData?.id]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    sendChat(roomData.id, newMessage);
    setNewMessage('');
  };

  const handleVote = (id) => {
    if (!votingOpen) return;
    vote(roomData.id, id);
    setUserVotedId(id);
    const voteKey = getVoteStorageKey(roomData.id, currentRoomData?.nowPlaying);
    if (voteKey) sessionStorage.setItem(voteKey, id.toString());
  };

  const validateInvite = async (trimmed, userExists) => {
    if (trimmed === user?.username.toLowerCase()) return t('roomInterface.cannotInviteYourself');
    if (!userExists) return t('roomInterface.userNotFound', { username: trimmed });
    const isMember = await getUserChannels(roomData.id, userExists.id);
    if (isMember) return t('roomInterface.alreadyMember');
    const { data } = await getInvitationsReceivedByUser(userExists.id);
    if (data.some((inv) => inv.channelId === roomData.id)) return t('roomInterface.pendingInvitation');
    return null;
  };

  const handleRoomInvite = async (e) => {
    if (e.key !== 'Enter') return;
    const trimmed = roomInviteQuery.trim().toLowerCase();
    if (!trimmed) return;
    const userExists = allUsers.find((u) => u.username.toLowerCase() === trimmed);
    const error = await validateInvite(trimmed, userExists);
    if (error) return alert(error);
    await createInvitation(2, userExists.id, roomData.id);
    alert(t('roomInterface.inviteSent', { username: userExists.username }));
    setRoomInviteQuery('');
  };

  const handleKick = async (username) => {
    if (username.trim() === '') return;
    const userTemp = await getUserByUsername(username.trim());
    if (!userTemp) return alert(t('roomInterface.userNotFound', { username }));
    if (userTemp.id === currentUser?.sub) return alert(t('roomInterface.cannotKickYourself'));
    const isMember = await getUserChannels(roomData.id, userTemp.id);
    if (!isMember) return alert(t('roomInterface.userNotInRoom'));
    try {
      await kickUserFromRoom(roomData.id, userTemp.id);
      alert(t('roomInterface.kickSent', { username: userTemp.username }));
      setMuteInput('');
    } catch (err) {
      alert(t('roomInterface.kickError'));
    }
  };

  const handleMute = (username) => {
    if (username.trim() === '') return;
    setMutedUsers((prev) => new Set([...prev, username]));
    alert(t('roomInterface.userMuted', { username }));
  };

  const handleUnmute = (username) => {
    setMutedUsers((prev) => {
      const next = new Set(prev);
      next.delete(username);
      return next;
    });
  };

  const handleDeleteRoom = async () => {
    if (!window.confirm(t('roomInterface.confirmDelete'))) return;
    try {
      await deleteRoom(roomData.id);
      handleLeaveRoom();
    } catch (err) {
      alert(t('roomInterface.deleteError'));
    }
  };

  const handleCoverChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    if (selectedFile.size > 500 * 1024) {
      alert(t('roomInterface.saveError'));
      e.target.value = '';
      return;
    }
    setPendingImageFile(selectedFile);
    setRoomCover(URL.createObjectURL(selectedFile));
  };

  const handleSaveMetadata = async () => {
    setIsSaving(true);
    try {
      const updated = await updateRoomMetadata(roomData.id, {
        title: pendingName !== roomData.name ? pendingName : undefined,
        frontImageFile: pendingImageFile ?? undefined,
      });
      if (updated.title) setRoomName(updated.title);
      if (updated.signedFrontImageUrl) setRoomCover(updated.signedFrontImageUrl);
      setPendingImageFile(null);
    } catch (err) {
      alert(t('roomInterface.saveError'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLeaveRoom = async () => {
    setCurrentRoomId(null);
    leaveRoom(roomData.id);
	  if (playbackMode == MODE_ROOM && currentTrack) {
      handlePlay(currentTrack, { mode: MODE_GLOBAL });
    }
    navigate(ROUTES.MUSICROOMS);
    const memberResponse = await getRoomMemberStatus(roomData.id);

    if (memberResponse.role != 'owner')
    {
      kickUserFromRoom(roomData.id, user.id);
    }
  };

  // ─── Return ───────────────────────────────────────────────────────────────
  return {
    // State
    roomData,
    roomName,
    roomCover,
    isHost,
    memberStatus,
    isSaving,
    pendingName,
    setPendingName,
    pendingImageFile,
    mutedUsers,
    muteInput,
    setMuteInput,
    roomInviteQuery,
    setRoomInviteQuery,
    newMessage,
    setNewMessage,
    roundSongs,
    votingOpen,
    timeLeft,
    messages,
    // Handlers
    handleSendMessage,
    handleVote,
    handleRoomInvite,
    handleKick,
    handleMute,
    handleUnmute,
    handleDeleteRoom,
    handleCoverChange,
    handleSaveMetadata,
    handleLeaveRoom,
    setRoomData,
    setRoomName,
    setRoomCover,
  };
}
