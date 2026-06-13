/*
  Warnings:

  - You are about to drop the column `playlistId` on the `Invitation` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_playlistId_fkey";

-- AlterTable
ALTER TABLE "Invitation" DROP COLUMN "playlistId";
