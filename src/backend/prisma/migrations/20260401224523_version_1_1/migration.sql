/*
  Warnings:

  - You are about to drop the `UserPlaylist` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserPlaylist" DROP CONSTRAINT "UserPlaylist_playlistId_fkey";

-- DropForeignKey
ALTER TABLE "UserPlaylist" DROP CONSTRAINT "UserPlaylist_userId_fkey";

-- AlterTable
ALTER TABLE "Invite" ADD COLUMN     "channelId" TEXT;

-- DropTable
DROP TABLE "UserPlaylist";

-- CreateTable
CREATE TABLE "PlaylistUser" (
    "userId" TEXT NOT NULL,
    "playlistId" TEXT NOT NULL,
    "fav" BOOLEAN NOT NULL,

    CONSTRAINT "PlaylistUser_pkey" PRIMARY KEY ("userId","playlistId")
);

-- AddForeignKey
ALTER TABLE "PlaylistUser" ADD CONSTRAINT "PlaylistUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlaylistUser" ADD CONSTRAINT "PlaylistUser_playlistId_fkey" FOREIGN KEY ("playlistId") REFERENCES "Playlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_channelId_fkey" FOREIGN KEY ("channelId") REFERENCES "Channel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
