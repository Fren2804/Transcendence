/*
  Warnings:

  - You are about to drop the `History` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `HistorySong` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "History" DROP CONSTRAINT "History_userId_fkey";

-- DropForeignKey
ALTER TABLE "HistorySong" DROP CONSTRAINT "HistorySong_historyId_fkey";

-- DropForeignKey
ALTER TABLE "HistorySong" DROP CONSTRAINT "HistorySong_songId_fkey";

-- DropTable
DROP TABLE "History";

-- DropTable
DROP TABLE "HistorySong";

-- CreateTable
CREATE TABLE "Historial" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Historial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HistorialSong" (
    "id" SERIAL NOT NULL,
    "historyId" TEXT NOT NULL,
    "songId" INTEGER,
    "playedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HistorialSong_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Historial_userId_key" ON "Historial"("userId");

-- AddForeignKey
ALTER TABLE "Historial" ADD CONSTRAINT "Historial_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialSong" ADD CONSTRAINT "HistorialSong_historyId_fkey" FOREIGN KEY ("historyId") REFERENCES "Historial"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistorialSong" ADD CONSTRAINT "HistorialSong_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE SET NULL ON UPDATE CASCADE;
