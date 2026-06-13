/*
  Warnings:

  - You are about to drop the column `frontImage` on the `Channel` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Channel" DROP COLUMN "frontImage",
ADD COLUMN     "coverKey" TEXT;
