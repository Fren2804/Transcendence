import React, { useState, useEffect } from 'react';
import './MusicRoomsPage.css';
import DisplayRooms from '../../components/DisplayRooms/DisplayRooms';
import CreateRoomPopUp from '../../components/CreateRoomPopUp/CreateRoomPopUp.jsx';
import RoomInterface from './RoomInterface.jsx';
import { useMusicRooms } from '@/context/MusicRoomsContext';
import { useTranslation } from 'react-i18next';
import { useRooms } from '@/context/RoomsWebSocketsContext';
import { GetAllRooms, joinRoom, deleteInvitationChannel } from '../../services/music-rooms';
import { MODE_GLOBAL, MODE_ROOM } from '../../context/music.constants.js';
import { useMusic } from '@/context/MusicContext';
import { useNavigate, generatePath } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { MinusIcon } from '@/assets/icons';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const mapRoom = (room) => ({
  id: room.channelId,
  name: room.title,
  cover: room.signedFrontImageUrl,
  labels: [room.tag1, room.tag2, room.tag3]
    .filter(Boolean)
    .map((tag) => tag.name),
  ...room,
});

// ─── Component ────────────────────────────────────────────────────────────────

export default function MusicRoomsPage() {
  const { t } = useTranslation();
  const { invites, setInvites } = useMusicRooms();
  const { joinRoom: joinRoomSocket } = useRooms();
  const { handlePlay, currentTrack, playbackMode } = useMusic();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [isPopUpOpen, setIsPopUpOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('rooms');

  // ─── Fetch rooms & resume global playback ──────────────────────────────────
  useEffect(() => {
    const fetchRooms = async () => {
      const data = await GetAllRooms();
      setRooms(data.map(mapRoom));
    };

    fetchRooms();

    const interval = setInterval(fetchRooms, 10000);
    return () => clearInterval(interval);
  }, [activeRoom]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const addRoom = async () => {
    setIsPopUpOpen(false);
    setActiveTab('rooms');
    const data = await GetAllRooms();
    setRooms(data.map(mapRoom));
  };

  const handleDeleteInvitation = async (inviteId) => {
    try {
      await deleteInvitationChannel(inviteId);
      setInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
    } catch (err) {
      console.error('Error deleting invitation:', err);
    }
  };

  const handleRoomNameChange = (newName) => {
    setActiveRoom((prev) => ({ ...prev, name: newName }));
    setRooms((prev) =>
      prev.map((r) => (r.id === activeRoom.id ? { ...r, name: newName } : r))
    );
  };

  const handleRoomCoverChange = (newCover) => {
    setActiveRoom((prev) => ({ ...prev, cover: newCover }));
    setRooms((prev) =>
      prev.map((r) => (r.id === activeRoom.id ? { ...r, cover: newCover } : r))
    );
  };

  const handleJoinRoom = async (channelId, roomData) => {
    await joinRoom(channelId);
    joinRoomSocket(channelId);
    //console.log('Joining room with nowPlaying:', roomData);
    handlePlay(roomData.nowPlaying, { mode: MODE_ROOM, roomId: channelId });
    navigate(generatePath(ROUTES.DETAIL_MUSICROOMS_ID, { musicroomsId: channelId }), {
      state: { room: roomData },
    });
  };

  // ─── Render: rooms list ────────────────────────────────────────────────────

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="title-group">
          <h1>{t('musicRooms.title')}</h1>
          <p className="subtitle">{t('musicRooms.subtitle')}</p>
        </div>
        <button className="create-btn" onClick={() => setIsPopUpOpen(true)}>
          {t('musicRooms.createBtn')}
        </button>
      </div>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'rooms' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('rooms')}
        >
          {t('musicRooms.tabs.allRooms')}
        </button>
        <button
          className={`tab-btn ${activeTab === 'invites' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('invites')}
        >
          {t('musicRooms.tabs.invites')}
          {invites.length > 0 && <span className="tab-dot" />}
        </button>
      </div>

      {activeTab === 'rooms' && (
        <div className="rooms-container">
          {rooms.map((room) => (
            <DisplayRooms
              key={room.id ?? room.channelId}
              {...room}
              onJoin={() => handleJoinRoom(room.channelId, room)}
            />
          ))}
        </div>
      )}

      {activeTab === 'invites' && (
        <div className="rooms-container">
          {invites.length === 0 ? (
            <p className="no-invites">{t('musicRooms.noInvites')}</p>
          ) : (
            invites.map((invite) => (
              <div key={invite.id}>
                <p className="invite-host">
                  {t('musicRooms.invitedBy', { host: invite.userInviter.username })}
                </p>
                <DisplayRooms
                  name={invite.channel?.title}
                  cover={invite.channel?.signedFrontImageUrl ?? invite.channel?.coverUrl}
                  labels={[
                    invite.channel?.firstTag?.name,
                    invite.channel?.secondTag?.name,
                    invite.channel?.thirdTag?.name,
                  ].filter(Boolean)}
                  onJoin={() =>
                    handleJoinRoom(invite.channel.id, {
                      ...invite.channel,
                      id: invite.channel.id,
                      channelId: invite.channel.id,
                      name: invite.channel?.title,
                      cover: invite.channel?.signedFrontImageUrl ?? invite.channel?.coverKey,
                      isHost: false,
                    })
                  }
                  actionIcon={<MinusIcon size={16} />}
                  onAction={() => handleDeleteInvitation(invite.id)}
                />
              </div>
            ))
          )}
        </div>
      )}

      {isPopUpOpen && (
        <CreateRoomPopUp onClose={() => setIsPopUpOpen(false)} onSubmit={addRoom} />
      )}
    </div>
  );
}
