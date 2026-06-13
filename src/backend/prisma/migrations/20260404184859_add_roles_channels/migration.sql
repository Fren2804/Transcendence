/*
  Warnings:

  - You are about to drop the column `userIdHost` on the `Channel` table. All the data in the column will be lost.
  - Added the required column `roleId` to the `UserChannel` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Channel" DROP CONSTRAINT "Channel_userIdHost_fkey";

-- AlterTable
ALTER TABLE "Channel" DROP COLUMN "userIdHost",
ALTER COLUMN "playingSongId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "UserChannel" ADD COLUMN     "roleId" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "RolesUserChannel" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "RolesUserChannel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RolesUserChannel_name_key" ON "RolesUserChannel"("name");

-- AddForeignKey
ALTER TABLE "UserChannel" ADD CONSTRAINT "UserChannel_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "RolesUserChannel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
