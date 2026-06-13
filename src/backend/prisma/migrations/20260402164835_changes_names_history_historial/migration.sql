/*
  Warnings:

  - You are about to drop the column `historyId` on the `HistorialSong` table. All the data in the column will be lost.
  - Added the required column `historialId` to the `HistorialSong` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "HistorialSong" DROP CONSTRAINT "HistorialSong_historyId_fkey";

-- AlterTable
ALTER TABLE "HistorialSong" DROP COLUMN "historyId",
ADD COLUMN     "historialId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "HistorialSong" ADD CONSTRAINT "HistorialSong_historialId_fkey" FOREIGN KEY ("historialId") REFERENCES "Historial"("id") ON DELETE CASCADE ON UPDATE CASCADE;
