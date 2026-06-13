export interface RoomChatMessage {
  id: string;
  channelId: string;
  userId: string;
  username: string;
  content: string;
  timestamp: string;
}

export interface PollOptionState {
  optionId: string;
  songId: number;
  label: string;
  votes: number;
}

export interface RoomPollOptionSummary {
  songId: number;
  label: string;
}

export interface RoomPollSummary {
  pollId: string;
  endsAt: string;
  status: 'active' | 'closed';
  totalVotes: number;
  options: RoomPollOptionSummary[];
}

export interface RoomPollState {
  pollId: string;
  channelId: string;
  createdBy: string;
  createdAt: string;
  endsAt: string;
  status: 'active' | 'closed';
  totalVotes: number;
  options: PollOptionState[];
}

export interface ChannelSyncVoteOption {
  songId: number;
  votes: number;
}

export interface RoomTag {
  id: number;
  name: string;
}

export interface ChannelSyncState {
  playingSongId: number;
  startedAt: number;
  preparedSongId: number | null;
  voteOptions: ChannelSyncVoteOption[];
}

export interface RoomSnapshot {
  channelId: string;
  playlistId: string;
  title: string;
  frontImage: string | null;
  signedFrontImageUrl: string | null;
  tag1: RoomTag | null;
  tag2: RoomTag | null;
  tag3: RoomTag | null;
  nowPlaying: {
    id: number;
    title: string;
    artist: string;
    duration: number;
    songKey: string;
    coverKey: string | null;
    signedSongUrl: string | null;
    signedCoverUrl: string | null;
  } | null;
  membersCount: number;
  activeUsersCount: number;
  syncState: ChannelSyncState | null;
  messages: RoomChatMessage[];
  activePoll: RoomPollSummary | null;
}
