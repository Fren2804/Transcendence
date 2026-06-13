import React, { useRef, useState } from 'react';
import PerfilCard from '@/components/PerfilCard/PerfilCard';
import { VolumeOffIcon, UserIcon, UploadIcon } from '@/assets/icons';
import SubmitButton from "@/components/Profile/Button/Button";
import { AuthTextField } from "@/components/MyTextFiled/MyTextFiled";
import './HostToolsPanel.css';

export default function HostToolsPanel({
  t,
  pendingName,
  setPendingName,
  pendingImageFile,
  handleCoverChange,
  handleSaveMetadata,
  isSaving,
  muteInput,
  setMuteInput,
  handleKick,
  mutedUsers,
  handleUnmute,
  handleDeleteRoom,
  setIsPanelOpen,
}) {
  const fileInputRef = useRef(null);

  const [isValidKick, setIsValidKick] = useState(false);
  const [isValidName, setIsValidName] = useState(false);

  const handleCoverButtonClick = () => {
    fileInputRef.current?.click();
    if (pendingName.length > 2 && pendingName.length < 20)
      setIsValidName(true);
    else
      setIsValidName(false);
  };




  return (
    <div className="host-panel-overlay" onClick={() => setIsPanelOpen(false)}>
      <div className="host-panel-card" onClick={(e) => e.stopPropagation()}>

        <PerfilCard />

        <div className="host-panel-form">

          {/* Change room name */}
          <AuthTextField
            type="text"
            label={t("roomInterface.changeName")}
            passwordToggle={false}
            value={pendingName}
            onChange={(e) => setPendingName(e.target.value)}
            rules={{ required: true, minLength: 2, maxLength: 20 }}
            onValidChange={setIsValidName}
          />

          {/* Change cover */}
          <SubmitButton
            type="button"
            isUpper={false}
            onClick={handleCoverButtonClick}
          >
            <UploadIcon size={20} />
              {pendingImageFile ? pendingImageFile.name : t("roomInterface.changeCover")}
          </SubmitButton>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverChange}
            style={{ display: "none" }}
          />

          {/* Save metadata */}
            <SubmitButton
              type="submit"
              isUpper={false}
              onClick={handleSaveMetadata}
              disabled={isSaving || !isValidName}
            >
            {isSaving ? t("roomInterface.saving") : t("roomInterface.saveChanges")}
            </SubmitButton>

          <hr style={{ margin: "1rem 0", opacity: 0.2 }} />

          {/* Kick user */}
          <div style={{ display: "flex", gap: "10px" }}>
            <AuthTextField
              label={t("roomInterface.usernamePlaceholder")}
              type="text"
              passwordToggle={false}
              value={muteInput}
              onChange={(e) => setMuteInput(e.target.value)}
              rules={{ required: true, minLength: 2 }}
              onValidChange={setIsValidKick}
            />
            <SubmitButton
              icon={<UserIcon size={20} />}
              type="danger"
              isUpper={false}
              onClick={() => handleKick(muteInput)}
              disabled={!isValidKick}
            >
            </SubmitButton>
          </div>

          {/* Muted users list */}
          {mutedUsers.size > 0 && (
            <div>
              <label>{t("roomInterface.mutedUsers")}</label>

              {[...mutedUsers].map((username) => (
                <div key={username} className="host-panel-muted-list">
                  <span>{username}</span>
                  <SubmitButton
                    icon={<VolumeOffIcon size={20} />}
                    type="button"
                    isUpper={false}
                    onClick={() => handleUnmute(username)}
                  >
                  </SubmitButton>
                </div>
              ))}
            </div>
          )}

          <hr style={{ margin: "1rem 0", opacity: 0.2 }} />

          {/* Delete room */}
          <SubmitButton
            type="danger"
            isUpper={false}
            onClick={handleDeleteRoom}
            >
            {t("roomInterface.deleteRoom")}
          </SubmitButton>
        </div>
      </div>
    </div>
  );
}
