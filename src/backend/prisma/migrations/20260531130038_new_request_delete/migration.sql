/*
  Warnings:

  - You are about to drop the column `token` on the `DeleteRequest` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId]` on the table `DeleteRequest` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ping` to the `DeleteRequest` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "DeleteRequest_token_key";

-- AlterTable
ALTER TABLE "DeleteRequest" DROP COLUMN "token",
ADD COLUMN     "ping" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "DeleteRequest_userId_key" ON "DeleteRequest"("userId");
