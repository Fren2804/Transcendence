import { useTranslation } from 'react-i18next';
import { SearchIcon, SliderIcon } from '@/assets/icons';
import './DiscoverPage.css';
import { useState } from "react";
import PaginationControl from "@/components/Pagination/PaginationControl";
import TrackResultsGrid from '@/components/TrackResultsGrid/TrackResultsGrid';
import { useTrackPlaylistModal } from '@/hooks/useTrackPlaylistModal';
import SubmitButton from "@/components/Profile/Button/Button";
import FiltredSection from "@/components/SearchBar/FiltredSection";
import { useSongSearch } from "@/hooks/useSongSearch";

export default function DiscoverPage({ searchQuery }) {
  const { t } = useTranslation();
  const [isShowedFiltedSection, setIsShowedFiltedSection] = useState(false);

  const [filters, setFilters] = useState({
    sortBy: "title",
    order: "asc",
    genreId: null,
    minDuration: null,
    maxDuration: null,
  });

  const {
    tracks,
    loading,
    error,
    page,
    totalPages,
    setPage,
  } = useSongSearch(searchQuery, {
    limit: 20,
    filters,
  });

  const {
    playlists,
    openModal,
    selectedTrack,
    addTrackToPlaylist,
    openPlaylistModal,
    closePlaylistModal,
  } = useTrackPlaylistModal();

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  return (
    <div className="search-page">

      <SubmitButton
        icon={<SliderIcon width={18} height={18} />}
        type={isShowedFiltedSection ? "submit" : "button"}
        onClick={() => setIsShowedFiltedSection(prev => !prev)}
        isUpper={false}
      >
        {t('search.button.filters.label')}
      </SubmitButton>

      {isShowedFiltedSection && (
        <div style={{ marginTop: '16px' }}>
          <FiltredSection
            tracks={tracks}
            onChangeFilters={handleFiltersChange}
          />
        </div>
      )}

      {searchQuery && (
        <div className="search-page__header-row">
          <h3 className="search-page__title">{t('search.title')}</h3>
            <span className="search-page__subtitle">
              {t('search.subtitle', { query: searchQuery })}
            </span>
        </div>
      )}

      {error && (
        <div className="search-page__no-results">
          <h3>{error}</h3>
        </div>
      )}

      {!loading && !error && tracks.length === 0 && (
        <div className="search-page__no-results">
          <div className="search-page__no-results-icon">
            <SearchIcon size={54} />
          </div>
          <h3 className="search-page__no-results-title">
            {t('search.noResult.subtitle')}
          </h3>
          <span className="search-page__no-results-label">
            {t('search.noResult.label', { query: searchQuery })}
          </span>
        </div>
      )}

      {tracks.length > 0 && (
        <>
          <TrackResultsGrid
            tracks={tracks}
            playlists={playlists}
            gridSx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 1.5,
              mt: 3,
            }}
            openModal={openModal}
            selectedTrack={selectedTrack}
            onOpenPlaylistModal={openPlaylistModal}
            onClosePlaylistModal={closePlaylistModal}
            onAddToPlaylist={addTrackToPlaylist}
          />
          <PaginationControl
            page={page}
            totalPages={totalPages}
            onChange={(e, value) => setPage(value)}
          />
        </>
      )}
    </div>
  );
}
