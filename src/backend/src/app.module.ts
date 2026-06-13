import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { ArtistsModule } from './artists/artists.module';
import { MusicGenresModule } from './musicGenres/musicGenres.module';
import { SongsModule } from './songs/songs.module';
import { PlaylistsModule } from './playlists/playlists.module';
import { PlaylistSongsModule } from './playlistSongs/playlistSongs.module';
import { UsersModule } from './users/users.module';
import { TagsChannelsModule } from './tagsChannels/tagsChannels.module';
import { UserChannelsModule } from './userChannels/userChannels.module';
import { AuthModule } from './auth/auth.module';
import { SettingsModule } from './settings/settings.module';
import { TypesInvitationsModule } from './typesInvitations/typesInvitations.module';
import { HistorialsModule } from './historials/historials.module';
import { FriendshipsModule } from './friendships/friendships.module';
import { HistorialSongsModule } from './historialSongs/historialSongs.module';
import { InvitationsModule } from './invitations/invitations.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { PresenceModule } from './onlineUsers/onlineUsers.module';
import { PublicApiModule } from './public-api/public-api.module';

import { RoomsModule } from './rooms/rooms.module';

@Module({
  imports: [
    CoreModule,
    ArtistsModule,
    MusicGenresModule,
    SongsModule,
    PlaylistsModule,
    PlaylistSongsModule,
    UsersModule,
    TagsChannelsModule,
    UserChannelsModule,
    AuthModule,
    SettingsModule,
    TypesInvitationsModule,
    HistorialsModule,
    FriendshipsModule,
    HistorialSongsModule,
    InvitationsModule,
    AnalyticsModule,
    PresenceModule,
    RoomsModule,
    PublicApiModule,
  ],
})
export class AppModule {}
