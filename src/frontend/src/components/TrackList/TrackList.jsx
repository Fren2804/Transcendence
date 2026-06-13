import TrackRow from "./TrackRow";

export default function TrackList({
  tracks,
  selectedTrack,
  removingTrack,
  setSelectedTrack,
  setRemovingTrack,
  onRemoveAsync,
  removingApi,
  isFavoritePage
}) {
  const handleRemove = async (track) => {
    if (removingApi)
      return; // empêche spam clic

    await onRemoveAsync(track);

    if (selectedTrack?.id === track.song.id)
      setSelectedTrack(null);
  };

  return (
    <>
      {tracks.map((track, index) => (
        <TrackRow
          key={track.song.id}
          track={track}
          playlistTracks={tracks}
          playlistIndex={index}
          isSelected={selectedTrack?.id === track.song.id}
          isRemoving={removingTrack === track.song.id}
          onSelect={setSelectedTrack}
          onRemove={handleRemove}
          isFavoritePage={isFavoritePage}
        />
      ))}
    </>
  );
}
