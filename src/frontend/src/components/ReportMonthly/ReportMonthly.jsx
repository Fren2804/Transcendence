import React from "react";
import "./ReportMonthly.css";
import { Trans, useTranslation } from "react-i18next";
import MediaCard from '@/components/MediaCard/MediaCard';
import ButtonPlay from '@/components/ButtonMusic/ButtonPlay';
import { PlusIcon } from '@/assets/icons';
import AddToPlaylistModal from '@/components/AddToPlaylistModal/AddToPlaylistModal';

export default function ReportMonthly({
  analytics = null,
  playlists = [],
  openModal = false,
  selectedTrack = null,
  onOpenPlaylistModal = () => {},
  onClosePlaylistModal = () => {},
  onAddToPlaylist = async () => {},
}) {
  const { t } = useTranslation();

  return (
    analytics?.mostPlayedSong && (
      <section className="orbit-section">
        <div className="orbit-content">
          <h3 className="orbit-title">{t("reportMonthly.title")}</h3>

          <div className="orbit-text">
            <p>
              <Trans
                i18nKey="reportMonthly.mostPlayedSong.label"
                values={{
                  title: analytics?.mostPlayedSong?.song?.title,
                  artist: analytics?.mostPlayedSong?.song?.artist?.name,
                  count: analytics?.mostPlayedSong?.plays
                }}
                components={{
                  span: <span className="orbit-text value" />
                }}
              />
            </p>
            <p>
              <Trans
                i18nKey="reportMonthly.mostPlayedArtist.label"
                values={{
                  artist: analytics?.mostPlayedArtist?.artist?.name,
                  count: analytics?.mostPlayedArtist?.plays
                }}
                components={{
                  span: <span className="orbit-text value" />
                }}
              />
            </p>
            <p>
              <Trans
                i18nKey="reportMonthly.mostPlayedGenre.label"
                values={{
                  genre: analytics?.mostPlayedGenre?.genre?.name,
                  count: analytics?.mostPlayedGenre?.plays
                }}
                components={{
                  span: <span className="orbit-text value" />
                }}
              />
            </p>
            <p>
              <Trans
                i18nKey="reportMonthly.totalSong.label"
                values={{
                  total: analytics?.totalSongs
                }}
                components={{
                  span: <span className="orbit-text value" />
                }}
              />
            </p>
          </div>
        </div>

        <MediaCard
          key={analytics?.mostPlayedSong?.song?.id}
          image={analytics?.mostPlayedSong?.song.coverUrl}
          title={analytics?.mostPlayedSong?.song.title}
          genre={analytics?.mostPlayedSong?.song.musicGenre?.name}
          author={analytics?.mostPlayedSong?.song.artist?.name}
          actionIcon={<PlusIcon size={16} />}
          onAction={() => onOpenPlaylistModal(analytics?.mostPlayedSong?.song)}
          overlay={
            <ButtonPlay
              track={analytics?.mostPlayedSong.song}
              size={24}
              className="play-btn"
            />
          }
        />
        <AddToPlaylistModal
          open={openModal}
          onClose={onClosePlaylistModal}
          track={selectedTrack}
          playlists={playlists}
          onAddToPlaylist={(selectedTrackToAdd, playlist) => onAddToPlaylist(selectedTrackToAdd.id, playlist.id)}
        />
      </section>
    )
  );
}
