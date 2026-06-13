import { Box } from '@mui/material';
import ButtonPlay from '@/components/ButtonMusic/ButtonPlay';
import { PlusIcon } from '@/assets/icons';
import AddToPlaylistModal from '@/components/AddToPlaylistModal/AddToPlaylistModal';
import MediaCard from '@/components/MediaCard/MediaCard';
import { MODE_GLOBAL } from '@/context/music.constants';

export function TrackResultsGrid({
  tracks = [],
  playlists = [],
  gridSx = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 2,
    mt: 3,
  },
  openModal = false,
  selectedTrack = null,
  onOpenPlaylistModal = () => {},
  onClosePlaylistModal = () => {},
  onAddToPlaylist = async () => {},
}) {
  return (
    <>
      <Box sx={gridSx}>
        {tracks.map((track, index) => (
          <MediaCard
            key={`${track.id ?? 'track'}-${index}`}
            image={track.coverUrl}
            title={track.title}
            genre={track.musicGenre.name}
            author={track.artist?.name}
            actionIcon={<PlusIcon size={16} />}
            onAction={() => onOpenPlaylistModal(track)}
            overlay={
              <ButtonPlay
                track={track}
                variant={MODE_GLOBAL}
                size={24}
                className="play-btn"
              />
            }
          />
        ))}
      </Box>

      <AddToPlaylistModal
        open={openModal}
        onClose={onClosePlaylistModal}
        track={selectedTrack}
        playlists={playlists}
        onAddToPlaylist={(selectedTrackToAdd, playlist) => onAddToPlaylist(selectedTrackToAdd.id, playlist.id)}
      />
    </>
  );
}

export default TrackResultsGrid;
