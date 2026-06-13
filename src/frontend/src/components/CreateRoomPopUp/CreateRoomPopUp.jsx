import React, { useState, useEffect, useRef } from 'react';
import PopUpRoomCard from '../PopUpRoomCard/PopUpRoomCard.jsx'
import PerfilCard from '../PerfilCard/PerfilCard.tsx';
import './CreateRoomPopUp.css';
import { useTranslation } from "react-i18next";
import { getLabels, createRoom } from '../../services/music-rooms.ts';
import { getPlaylistsByUser } from '@/services/playlists';
import { useAuth } from '@/context/AuthContext';
import SubmitButton from "@/components/Profile/Button/Button";
import { AuthTextField } from "@/components/MyTextFiled/MyTextFiled";



export default function CreateRoomPopUp({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({ name: '', cover: "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fmedia.tenor.com%2F0hjOGLFaQa0AAAAd%2Flofi-girl-lofi.gif&f=1&nofb=1&ipt=6bbbca061403b2edae1f7abfc6c83dc72c90b7e575772e929242229b663bf052", search: '', labels: [] });
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [coverFile, setCoverFile] = useState(null);

  const { t } = useTranslation();
  const [tab, setTab] = useState(1);

  const [labels, setLabels] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [isValidTextField1, setIsValidTextField1] = useState(false);

  useEffect(() => {
    const fetchLabels = async () => {
      const data = await getLabels();
      setLabels(data);
    };
    const fetchPlaylists = async () => {
      const data = await getPlaylistsByUser();
      setPlaylists(data.data);
    };
    fetchLabels();
    fetchPlaylists();
  }, []);


  const [previewUrl, setPreviewUrl] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const MAX_SIZE = 500 * 1024; // 500KB max
    if (selectedFile.size > MAX_SIZE) {
      alert(t('createRoomPopUp.imageTooLarge'));
      return;
    }

    setCoverFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (ev) => setPreviewUrl(ev.target.result);
    reader.onerror = () => alert(t('createRoomPopUp.fileReadError'));
    reader.readAsDataURL(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("title", formData.name);
    data.append("playlistId", formData.selectedPlaylist);
    if (coverFile)
      data.append("frontImageFile", coverFile);
    formData.labels.forEach((labelName, index) => {
      const labelObj = labels.find(l => l.name === labelName);
      if (labelObj) data.append(`tag${index + 1}`, labelObj.id);
    });
    const result = await createRoom(data);
    onSubmit({ ...formData, id: result.channelId });
  };
  return (
    <div className="createroom-overlay">
      <PerfilCard className="createroom-card">
        <h2>{t('createRoomPopUp.createBtn')}</h2>

        <PopUpRoomCard {...formData} cover={previewUrl || formData.cover} />

        <form onSubmit={handleSubmit} className="createroom-form">
          {tab === 1 && (
            <>
              <AuthTextField
                type="text"
                label={t('createRoomPopUp.inputName')}
                passwordToggle={false}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                rules={{ required: true, minLength: 2, maxLength: 20 }}
                onValidChange={setIsValidTextField1}
              />

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <div className="createroom-cover-row">
                <SubmitButton
                  type="button"
                  isUpper={false}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {t('createRoomPopUp.chooseFile')}
                </SubmitButton>
                <span className="createroom-cover-filename">
                  {previewUrl ? t('createRoomPopUp.fileSelected') : t('createRoomPopUp.noFile')}
                </span>
              </div>
            </>
          )}

          {tab === 2 && (
            <>
              <select
                className="createroom-select"
                value={formData.selectedPlaylist || ""}
                onChange={(e) => setFormData({ ...formData, selectedPlaylist: e.target.value })}
              >
                <option value="" disabled>{t('createRoomPopUp.playlistPlaceholder')}</option>
                {playlists.map((playlist) => (
                  <option
                    key={playlist.id}
                    value={playlist.id}
                    disabled={playlist.songsCount < 3}
                  >
                    {playlist.title} {playlist.songsCount < 3 ? t('createRoomPopUp.notEnoughSongs') : ''}
                  </option>
                ))}
              </select>

              <label>{t('createRoomPopUp.labels')}</label>
              <div className="createroom-labels-container">
                <div className="createroom-labels-wrapper">
                  {labels.map((label) => {
                    const active = formData.labels?.includes(label.name);
                    return (
                      <button
                        key={label.id}
                        type="button"
                        className={active ? "genre-selected-btn" : "genre-btn-variant"}
                        onClick={() => {
                          const current = formData.labels || [];
                          if (!active && current.length >= 3) return;

                          const updated = active
                            ? current.filter(l => l !== label.name)
                            : [...current, label.name];

                          setFormData({ ...formData, labels: updated });
                        }}
                      >
                        {label.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div className="createroom-actions">
            <SubmitButton
              type="button"
              className="profile-btn-danger"
              isUpper={false}
              onClick={tab === 1 ? onClose : () => setTab(1)}
            >
              {tab === 1 ? t('createRoomPopUp.cancel') : t('createRoomPopUp.back')}
            </SubmitButton>

            {tab === 1 ? (
              <SubmitButton
                type="button"
                isUpper={false}
                onClick={() => setTab(2)}
                disabled={!isValidTextField1}
              >
                {t('createRoomPopUp.next')}
              </SubmitButton>
            ) : (
              <SubmitButton
                type="submit"
                isUpper={false}
                disabled={!formData.selectedPlaylist}
              >
                {t('createRoomPopUp.createBtn')}
              </SubmitButton>
            )}
          </div>
        </form>
      </PerfilCard>
    </div>
  );
}
