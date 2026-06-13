import React, { useState, useEffect } from 'react';
import './RoomInterface.css';
import SongVotes from '@/components/SongVotes/SongVotes';
import RoomChat from '@/components/RoomChat/RoomChat';
import { SettingsIcon, ChevronLeftIcon } from '@/assets/icons';
import { useTranslation } from 'react-i18next';
import SearchBar from '@/components/SearchBar/SearchBar';
import SubmitButton from "@/components/Profile/Button/Button";
import PlaylistHeader from "@/components/PlaylistHeader/PlaylistHeader";
import HostToolsPanel from './HostToolsPanel';
import { useRoom } from '@/hooks/useRoom';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/config/routes';

export default function RoomInterface() {
  const { musicroomsId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const {
    // State
    roomData,
    roomName,
    roomCover,
    isHost,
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
  } = useRoom();

  if (!roomData) return null;

  return (
    <div>
      {isHost && isPanelOpen && (
        <HostToolsPanel
          t={t}
          pendingName={pendingName}
          setPendingName={setPendingName}
          pendingImageFile={pendingImageFile}
          handleCoverChange={handleCoverChange}
          handleSaveMetadata={handleSaveMetadata}
          isSaving={isSaving}
          muteInput={muteInput}
          setMuteInput={setMuteInput}
          handleKick={handleKick}
          mutedUsers={mutedUsers}
          handleUnmute={handleUnmute}
          handleDeleteRoom={handleDeleteRoom}
          setIsPanelOpen={setIsPanelOpen}
        />
      )}


<div className="room-header-wrapper">
  <PlaylistHeader
    playlistImg={roomCover}
    title={roomName}
    subtitle={isHost ? t("roomInterface.hostView") : t("roomInterface.userView")}
  />

  <div className="room-top-section">
    <div className="header-controls">
      <SearchBar
        className="searchbar"
        value={roomInviteQuery}
        onChange={setRoomInviteQuery}
        onKeyDown={handleRoomInvite}
        placeholder={t('roomInterface.invite')}
      />
      <div className="btn-wrapper">
        <SubmitButton type="submit" onClick={handleLeaveRoom}>
          <ChevronLeftIcon alt="back" width={20} height={20} />
          {t('roomInterface.backBtn')}
        </SubmitButton>
      </div>

        {isHost && (
           <div className="btn-wrapper">
            <SubmitButton type="submit" onClick={() => setIsPanelOpen(!isPanelOpen)}>
              {isPanelOpen ? t('roomInterface.closeTools') : (
                <>
                  <SettingsIcon alt="settings" width={20} height={20} />
                  {t('roomInterface.hostTools')}
                </>
              )}
            </SubmitButton>
        </div>
      )}
    </div>
  </div>
</div>

      <main className="room-layout">
        <SongVotes
          songs={roundSongs}
          onVote={handleVote}
          votingOpen={votingOpen}
          timeLeft={timeLeft - 10}
        />
        <RoomChat
          messages={messages}
          newMessage={newMessage}
          onMessageChange={setNewMessage}
          onSendMessage={handleSendMessage}
        />
      </main>
    </div>
  );
}
