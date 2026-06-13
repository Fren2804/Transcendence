import { FeaturedHero } from '@/components/FeaturedHero/FeaturedHero';
import { Separator } from '@/components/Separator/Separator';
import { useTranslation } from 'react-i18next';
import TrackResultsGrid from '@/components/TrackResultsGrid/TrackResultsGrid';
import { useTrackPlaylistModal } from '@/hooks/useTrackPlaylistModal';
import ReportMonthly from '@/components/ReportMonthly/ReportMonthly';
import { useMusic } from '@/context/MusicContext';
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from 'react';
import { getCurrentMonthAnalytics } from '@/services/analytics';

export default function Home() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const { recentTracks, historyRefreshToken } = useMusic();

  const {
    playlists,
    openModal,
    selectedTrack,
    addTrackToPlaylist,
    openPlaylistModal,
    closePlaylistModal,
  } = useTrackPlaylistModal();

  const [analytics, setAnalytics] = useState(null);

  async function fetchAnalytics() {
    try {
      const data = await getCurrentMonthAnalytics();
      setAnalytics(data);
      //console.log("Current month analytics:", data);
    } catch (error) {
      //console.error("Failed to fetch analytics:", error);
    }
  }

  useEffect(() => {
    if (user?.id) {
      fetchAnalytics();
    }
  }, [user?.id, historyRefreshToken]);

  return (
    <div>
      <FeaturedHero />
      {recentTracks?.length > 0 && (
      <>
        <Separator
          title={t('home.separator.title')}
          // linkText={t('home.separator.subtitle')}
          // linkHref={ROUTES.DISCOVER}
        />
        <TrackResultsGrid
            tracks={recentTracks}
            playlists={playlists}
            openModal={openModal}
            selectedTrack={selectedTrack}
            onOpenPlaylistModal={openPlaylistModal}
            onClosePlaylistModal={closePlaylistModal}
            onAddToPlaylist={addTrackToPlaylist}
          />
        </>
      )}
      {analytics && analytics?.totalSongs > 0 && (
        <ReportMonthly
          analytics={analytics}
          playlists={playlists}
          openModal={openModal}
          selectedTrack={selectedTrack}
          onOpenPlaylistModal={openPlaylistModal}
          onClosePlaylistModal={closePlaylistModal}
          onAddToPlaylist={addTrackToPlaylist}
        />
      )}
    </div>
  );
}
