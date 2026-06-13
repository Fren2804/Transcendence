import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import fs from "fs/promises";
import path from "path";
import bcrypt from "bcrypt";
import { use } from "passport";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const resetSequence = async (tableName: string) => {
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"${tableName}"', 'id'), COALESCE((SELECT MAX("id") FROM "${tableName}"), 0), true);`,
  );
};

type MusicGenreInput =
{
  id?: number,
  name: string
};

type ArtistInput =
{
  id?: number,
  name: string
};

type SongInput = 
{
  id?: number,
  title: string,
  duration: number,
  genreId: number,
  artistId: number,
  songKey: string,
  coverKey?: string | null
};

type UserInput = 
{
  id?: string,
  email: string,
  username: string,
  password?: string | null,
  firstName?: string | null,
  lastName?: string | null,
  birthDate?: string | null,
  bio?: string | null,
  avatarKey?: string | null
};

type SettingsInput =
{
  userId: string,
  theme: string,
  language: string,
  pushNotifications: boolean,
  emailNotifications: boolean
}

type PlaylistInput =
{
  id?: string,
  userId: string,
  title: string,
  coverKey?: string | null,
  bio?: string | null,
  fav: boolean
}

type PlaylistSongInput =
{
  playlistId: string,
  songId: number
}

type HistorialInput =
{
  id: string,
  userId: string
}

type HistorialSongInput =
{
  id: number,
  historialId: string,
  songId?: number | null
}

type TypesInvitationInput =
{
  id: number,
  type: string
}

type InvitationInput =
{
  id: number,
  typeId: number,
  userIdInviter: string,
  userIdInvitee: string,
  channelId?: string | null,
  information?: string | null
}

type FriendshipInput = 
{
  id: number,
  user1Id: string,
  user2Id: string
}

type TagsChannelInput =
{
  id: number,
  name: string
}

type ChannelInput =
{
  id: string,
  title: string,
  frontImage?: string | null,
  playingSongId?: number | null,
  tag1?: number | null,
  tag2?: number | null,
  tag3?: number | null,
  listeningUsers: number,
  playlistId: string
}

type RolesUserChannelInput =
{
  id: number,
  name: string
}

type UserChannelInput =
{
  channelId: string,
  userId: string,
  roleId: number
}

async function main() {

  var filePath = path.join(process.cwd(), "prisma", "musicGenres.json");
  var raw = await fs.readFile(filePath, "utf-8");
  const genres = JSON.parse(raw) as MusicGenreInput[];

  await prisma.musicGenre.createMany({
    data: genres,
    skipDuplicates: true,
  });

  console.log("✅ MusicGenre insertado");

  filePath = path.join(process.cwd(), "prisma", "artists.json");
  raw = await fs.readFile(filePath, "utf-8");
  const artists = JSON.parse(raw) as ArtistInput[];

  await prisma.artist.createMany({
    data: artists,
    skipDuplicates: true,
  })

  console.log("✅ Artist insertado");

  filePath = path.join(process.cwd(), "prisma", "songs.json");
  raw = await fs.readFile(filePath, "utf-8");
  const songs = JSON.parse(raw) as SongInput[];

  await prisma.song.createMany({
    data: songs,
    skipDuplicates: true,
  })

  console.log("✅ Song insertado");

  filePath = path.join(process.cwd(), "prisma", "users.json");
  raw = await fs.readFile(filePath, "utf-8");
  const users = JSON.parse(raw) as UserInput[];

  for (const user of users)
  {
    var hashedPassword
    if (user.password)
    {
      hashedPassword = await bcrypt.hash(user.password, 10);
    }
    else
    {
      hashedPassword = null;
    }

    await prisma.user.create({
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        password: hashedPassword,
        firstName: user.firstName,
        lastName: user.lastName,
        birthDate: user.birthDate,
        bio: user.bio,
        avatarKey: user.avatarKey
      }
  })
  }

  console.log("✅ Users insertado");

  filePath = path.join(process.cwd(), "prisma", "settings.json");
  raw = await fs.readFile(filePath, "utf-8");
  const settings = JSON.parse(raw) as SettingsInput[];

  await prisma.settings.createMany({
    data: settings,
    skipDuplicates: true,
  })

  console.log("✅ Settings insertado");

  filePath = path.join(process.cwd(), "prisma", "playlists.json");
  raw = await fs.readFile(filePath, "utf-8");
  const playlists = JSON.parse(raw) as PlaylistInput[];

  await prisma.playlist.createMany({
    data: playlists,
    skipDuplicates: true,
  })

  console.log("✅ Playlist insertado");

  filePath = path.join(process.cwd(), "prisma", "playlistSongs.json");
  raw = await fs.readFile(filePath, "utf-8");
  const playlistSongs = JSON.parse(raw) as PlaylistSongInput[];

  await prisma.playlistSong.createMany({
    data: playlistSongs,
    skipDuplicates: true,
  })

  console.log("✅ PlaylistSongs insertado");


  filePath = path.join(process.cwd(), "prisma", "historials.json");
  raw = await fs.readFile(filePath, "utf-8");
  const historials = JSON.parse(raw) as HistorialInput[];

  await prisma.historial.createMany({
    data: historials,
    skipDuplicates: true,
  })

  console.log("✅ Historial insertado");

  filePath = path.join(process.cwd(), "prisma", "historialSongs.json");
  raw = await fs.readFile(filePath, "utf-8");
  const historialSongs = JSON.parse(raw) as HistorialSongInput[];

  await prisma.historialSong.createMany({
    data: historialSongs,
    skipDuplicates: true,
  })

  console.log("✅ HistorialSong insertado");

  filePath = path.join(process.cwd(), "prisma", "typesInvitations.json");
  raw = await fs.readFile(filePath, "utf-8");
  const typesInvitations = JSON.parse(raw) as TypesInvitationInput[];

  await prisma.typesInvitation.createMany({
    data: typesInvitations,
    skipDuplicates: true,
  })

  console.log("✅ TypesInvitation insertado");

  filePath = path.join(process.cwd(), "prisma", "invitations.json");
  raw = await fs.readFile(filePath, "utf-8");
  const invitations = JSON.parse(raw) as InvitationInput[];

  await prisma.invitation.createMany({
    data: invitations,
    skipDuplicates: true,
  })

  console.log("✅ Invitation insertado");

  filePath = path.join(process.cwd(), "prisma", "friendships.json");
  raw = await fs.readFile(filePath, "utf-8");
  const friendships = JSON.parse(raw) as FriendshipInput[];

  await prisma.friendship.createMany({
    data: friendships,
    skipDuplicates: true,
  })

  console.log("✅ Friendship insertado");

  filePath = path.join(process.cwd(), "prisma", "tagsChannels.json");
  raw = await fs.readFile(filePath, "utf-8");
  const tagsChannels = JSON.parse(raw) as TagsChannelInput[];
  
  await prisma.tagsChannel.createMany({
    data: tagsChannels,
    skipDuplicates: true,
  })

  console.log("✅ TagsChannel insertado");

  filePath = path.join(process.cwd(), "prisma", "channels.json");
  raw = await fs.readFile(filePath, "utf-8");
  const channels = JSON.parse(raw) as ChannelInput[];
  
  await prisma.channel.createMany({
    data: channels,
    skipDuplicates: true,
  })

  console.log("✅ Channel insertado");

  filePath = path.join(process.cwd(), "prisma", "rolesUserChannels.json");
  raw = await fs.readFile(filePath, "utf-8");
  const rolesUserChannels = JSON.parse(raw) as RolesUserChannelInput[];
  
  await prisma.rolesUserChannel.createMany({
    data: rolesUserChannels,
    skipDuplicates: true,
  })

  console.log("✅ RolesUserChannel insertado");


  filePath = path.join(process.cwd(), "prisma", "userChannels.json");
  raw = await fs.readFile(filePath, "utf-8");
  const userChannels = JSON.parse(raw) as UserChannelInput[];
  
  await prisma.userChannel.createMany({
    data: userChannels,
    skipDuplicates: true,
  })

  console.log("✅ UserChannel insertado");

  await resetSequence('Artist');
  await resetSequence('MusicGenre');
  await resetSequence('Song');
  await resetSequence('HistorialSong');
  await resetSequence('TypesInvitation');
  await resetSequence('Invitation');
  await resetSequence('Friendship');
  await resetSequence('TagsChannel');
  await resetSequence('RolesUserChannel');




  

}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });