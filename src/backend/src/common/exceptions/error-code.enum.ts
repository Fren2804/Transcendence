/**
 * Standardized error codes for the entire application
 * Each code maps to a specific status code and message
 */
export enum ErrorCode {
  // Resource not found (404)
  PLAYLIST_NOT_FOUND = 'PLAYLIST_NOT_FOUND',
  SONG_NOT_FOUND = 'SONG_NOT_FOUND',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  ARTIST_NOT_FOUND = 'ARTIST_NOT_FOUND',
  MUSIC_GENRE_NOT_FOUND = 'MUSIC_GENRE_NOT_FOUND',
  HISTORIAL_NOT_FOUND = 'HISTORIAL_NOT_FOUND',
  HISTORIAL_SONG_NOT_FOUND = 'HISTORIAL_SONG_NOT_FOUND',
  FRIENDSHIP_NOT_FOUND = 'FRIENDSHIP_NOT_FOUND',
  TAG_CHANNEL_NOT_FOUND = 'TAG_CHANNEL_NOT_FOUND',
  ROLE_USER_CHANNEL_NOT_FOUND = 'ROLE_USER_CHANNEL_NOT_FOUND',
  USER_CHANNEL_NOT_FOUND = 'USER_CHANNEL_NOT_FOUND',
  TYPE_INVITATION_NOT_FOUND = 'TYPE_INVITATION_NOT_FOUND',
  PLAYLIST_SONG_NOT_FOUND = 'PLAYLIST_SONG_NOT_FOUND',
  SETTINGS_NOT_FOUND = 'SETTINGS_NOT_FOUND',
  CHANNEL_NOT_FOUND = 'CHANNEL_NOT_FOUND',
  ANALYTICS_NOT_FOUND = 'ANALYTICS_NOT_FOUND',

  // Validation errors (400)
  INVALID_INPUT = 'INVALID_INPUT',
  SONG_ALREADY_IN_PLAYLIST = 'SONG_ALREADY_IN_PLAYLIST',
  INVALID_EMAIL_OR_PASSWORD = 'INVALID_EMAIL_OR_PASSWORD',
  INVALID_PARAMETER = 'INVALID_PARAMETER',
  INVALID_MEDIA_TYPE = 'INVALID_MEDIA_TYPE',
  MEDIA_TOO_LARGE = 'MEDIA_TOO_LARGE',
  MISSING_FILES = 'MISSING_FILES',
  INVALID_AUDIO_FILE = 'INVALID_AUDIO_FILE',
  INVITATION_ALREADY_EXISTS = 'INVITATION_ALREADY_EXISTS',
  ALREADY_FRIENDS = 'ALREADY_FRIENDS',
  INVALID_VOTE_OPTION = 'INVALID_VOTE_OPTION',
  INVALID_PING = 'INVALID_PING',
  TOO_MANY_REQUESTS = 'TOO_MANY_REQUESTS',

  // Conflict (409)
  PLAYLIST_ALREADY_EXISTS = 'PLAYLIST_ALREADY_EXISTS',
  EMAIL_ALREADY_IN_USE = 'EMAIL_ALREADY_IN_USE',
  USERNAME_ALREADY_IN_USE = 'USERNAME_ALREADY_IN_USE',

  // Permission errors (403)
  FORBIDDEN = 'FORBIDDEN',
  UNAUTHORIZED = 'UNAUTHORIZED',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  CHANNEL_ACCESS_DENIED = 'CHANNEL_ACCESS_DENIED',
  POLL_NOT_ACTIVE = 'POLL_NOT_ACTIVE',

  // Internal errors (500)
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  MEDIA_UPLOAD_FAILED = 'MEDIA_UPLOAD_FAILED',
  MEDIA_SIGN_FAILED = 'MEDIA_SIGN_FAILED',
}

/**
 * Map error codes to HTTP status codes
 */
export const ERROR_CODE_TO_STATUS: Record<ErrorCode, number> = {
  // 404
  [ErrorCode.PLAYLIST_NOT_FOUND]: 404,
  [ErrorCode.SONG_NOT_FOUND]: 404,
  [ErrorCode.USER_NOT_FOUND]: 404,
  [ErrorCode.ARTIST_NOT_FOUND]: 404,
  [ErrorCode.MUSIC_GENRE_NOT_FOUND]: 404,
  [ErrorCode.HISTORIAL_NOT_FOUND]: 404,
  [ErrorCode.HISTORIAL_SONG_NOT_FOUND]: 404,
  [ErrorCode.FRIENDSHIP_NOT_FOUND]: 404,
  [ErrorCode.TAG_CHANNEL_NOT_FOUND]: 404,
  [ErrorCode.ROLE_USER_CHANNEL_NOT_FOUND]: 404,
  [ErrorCode.USER_CHANNEL_NOT_FOUND]: 404,
  [ErrorCode.TYPE_INVITATION_NOT_FOUND]: 404,
  [ErrorCode.PLAYLIST_SONG_NOT_FOUND]: 404,
  [ErrorCode.SETTINGS_NOT_FOUND]: 404,
  [ErrorCode.CHANNEL_NOT_FOUND]: 404,
  [ErrorCode.ANALYTICS_NOT_FOUND]: 404,

  // 400
  [ErrorCode.INVALID_INPUT]: 400,
  [ErrorCode.SONG_ALREADY_IN_PLAYLIST]: 400,
  [ErrorCode.INVALID_EMAIL_OR_PASSWORD]: 400,
  [ErrorCode.INVALID_PARAMETER]: 400,
  [ErrorCode.INVALID_MEDIA_TYPE]: 400,
  [ErrorCode.MEDIA_TOO_LARGE]: 400,
  [ErrorCode.MISSING_FILES]: 400,
  [ErrorCode.INVALID_AUDIO_FILE]: 400,
  [ErrorCode.INVITATION_ALREADY_EXISTS]: 400,
  [ErrorCode.ALREADY_FRIENDS]: 400,
  [ErrorCode.INVALID_VOTE_OPTION]: 400,
  [ErrorCode.INVALID_PING]: 400,
  [ErrorCode.TOO_MANY_REQUESTS]: 429,

  // 409
  [ErrorCode.PLAYLIST_ALREADY_EXISTS]: 409,
  [ErrorCode.EMAIL_ALREADY_IN_USE]: 409,
  [ErrorCode.USERNAME_ALREADY_IN_USE]: 409,

  // 403
  [ErrorCode.FORBIDDEN]: 403,
  [ErrorCode.INSUFFICIENT_PERMISSIONS]: 403,
  [ErrorCode.CHANNEL_ACCESS_DENIED]: 403,

  // 401
  [ErrorCode.UNAUTHORIZED]: 401,

  // 409
  [ErrorCode.POLL_NOT_ACTIVE]: 409,

  // 500
  [ErrorCode.INTERNAL_SERVER_ERROR]: 500,
  [ErrorCode.MEDIA_UPLOAD_FAILED]: 500,
  [ErrorCode.MEDIA_SIGN_FAILED]: 500,
};

/**
 * Map error codes to user-friendly messages
 */
export const ERROR_CODE_TO_MESSAGE: Record<ErrorCode, string> = {
  [ErrorCode.PLAYLIST_NOT_FOUND]: 'Playlist not found',
  [ErrorCode.SONG_NOT_FOUND]: 'Song not found',
  [ErrorCode.USER_NOT_FOUND]: 'User not found',
  [ErrorCode.ARTIST_NOT_FOUND]: 'Artist not found',
  [ErrorCode.MUSIC_GENRE_NOT_FOUND]: 'Music genre not found',
  [ErrorCode.HISTORIAL_NOT_FOUND]: 'History not found',
  [ErrorCode.HISTORIAL_SONG_NOT_FOUND]: 'Song not found in history',
  [ErrorCode.FRIENDSHIP_NOT_FOUND]: 'Friendship not found',
  [ErrorCode.TAG_CHANNEL_NOT_FOUND]: 'Channel tag not found',
  [ErrorCode.ROLE_USER_CHANNEL_NOT_FOUND]: 'User role in channel not found',
  [ErrorCode.USER_CHANNEL_NOT_FOUND]: 'User in channel not found',
  [ErrorCode.TYPE_INVITATION_NOT_FOUND]: 'Invitation type not found',
  [ErrorCode.PLAYLIST_SONG_NOT_FOUND]: 'Song not found in playlist',
  [ErrorCode.SETTINGS_NOT_FOUND]: 'Settings not found',
  [ErrorCode.CHANNEL_NOT_FOUND]: 'Channel not found',

  [ErrorCode.ANALYTICS_NOT_FOUND]: 'Analytics not found',
  [ErrorCode.INVALID_INPUT]: 'Invalid input provided',
  [ErrorCode.SONG_ALREADY_IN_PLAYLIST]: 'Song is already in the playlist',
  [ErrorCode.INVALID_EMAIL_OR_PASSWORD]: 'Invalid email or password',
  [ErrorCode.INVALID_PARAMETER]: 'Invalid parameter provided',
  [ErrorCode.INVALID_MEDIA_TYPE]: 'Invalid media type',
  [ErrorCode.MEDIA_TOO_LARGE]: 'Media file is too large',
  [ErrorCode.MISSING_FILES]: 'Required files are missing',
  [ErrorCode.INVALID_AUDIO_FILE]: 'Invalid audio file or unable to read duration',
  [ErrorCode.INVITATION_ALREADY_EXISTS]: 'An invitation already exists between these users',
  [ErrorCode.ALREADY_FRIENDS]: 'Users are already friends',
  [ErrorCode.INVALID_VOTE_OPTION]: 'Invalid vote options',
  [ErrorCode.TOO_MANY_REQUESTS]: 'Too many requests',

  [ErrorCode.INVALID_PING]: 'Invalid or expired token',
  [ErrorCode.PLAYLIST_ALREADY_EXISTS]:
    'A playlist with this title already exists',
  [ErrorCode.EMAIL_ALREADY_IN_USE]: 'Email already in use',
  [ErrorCode.USERNAME_ALREADY_IN_USE]: 'Username already in use',

  [ErrorCode.FORBIDDEN]: 'Access forbidden',
  [ErrorCode.INSUFFICIENT_PERMISSIONS]: 'You do not have permission to perform this action',
  [ErrorCode.CHANNEL_ACCESS_DENIED]: 'You are not allowed to access this channel',
  [ErrorCode.UNAUTHORIZED]: 'Unauthorized',
  [ErrorCode.POLL_NOT_ACTIVE]: 'No active poll found for this channel',

  [ErrorCode.INTERNAL_SERVER_ERROR]: 'An internal server error occurred',
  [ErrorCode.MEDIA_UPLOAD_FAILED]: 'Media upload failed',
  [ErrorCode.MEDIA_SIGN_FAILED]: 'Media URL signing failed',
};
