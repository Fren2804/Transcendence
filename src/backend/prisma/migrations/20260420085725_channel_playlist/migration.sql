/*
  Warnings:

  - You are about to drop the `PlaylistChannel` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `playlistId` to the `Channel` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "PlaylistChannel" DROP CONSTRAINT "PlaylistChannel_channelId_fkey";

-- DropForeignKey
ALTER TABLE "PlaylistChannel" DROP CONSTRAINT "PlaylistChannel_playlistId_fkey";

-- AlterTable
ALTER TABLE "Channel" ADD COLUMN     "playlistId" TEXT NOT NULL;

-- DropTable
DROP TABLE "PlaylistChannel";

-- AddForeignKey
ALTER TABLE "Channel" ADD CONSTRAINT "Channel_playlistId_fkey" FOREIGN KEY ("playlistId") REFERENCES "Playlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
