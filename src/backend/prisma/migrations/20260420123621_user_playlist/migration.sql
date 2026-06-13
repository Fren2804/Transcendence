/*
  Warnings:

  - You are about to drop the `PlaylistUser` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `fav` to the `Playlist` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Playlist` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "PlaylistUser" DROP CONSTRAINT "PlaylistUser_playlistId_fkey";

-- DropForeignKey
ALTER TABLE "PlaylistUser" DROP CONSTRAINT "PlaylistUser_userId_fkey";

-- AlterTable
ALTER TABLE "Playlist" ADD COLUMN     "fav" BOOLEAN NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL;

-- DropTable
DROP TABLE "PlaylistUser";

-- AddForeignKey
ALTER TABLE "Playlist" ADD CONSTRAINT "Playlist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
