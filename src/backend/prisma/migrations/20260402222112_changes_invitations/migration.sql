/*
  Warnings:

  - You are about to drop the `Invite` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TypesInvites` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Invite" DROP CONSTRAINT "Invite_channelId_fkey";

-- DropForeignKey
ALTER TABLE "Invite" DROP CONSTRAINT "Invite_typeId_fkey";

-- DropForeignKey
ALTER TABLE "Invite" DROP CONSTRAINT "Invite_userIdInvitee_fkey";

-- DropForeignKey
ALTER TABLE "Invite" DROP CONSTRAINT "Invite_userIdInviter_fkey";

-- DropTable
DROP TABLE "Invite";

-- DropTable
DROP TABLE "TypesInvites";

-- CreateTable
CREATE TABLE "TypesInvitation" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "TypesInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invitation" (
    "id" SERIAL NOT NULL,
    "typeId" INTEGER NOT NULL,
    "userIdInviter" TEXT NOT NULL,
    "userIdInvitee" TEXT NOT NULL,
    "channelId" TEXT,
    "information" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_typeId_userIdInviter_userIdInvitee_key" ON "Invitation"("typeId", "userIdInviter", "userIdInvitee");

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "TypesInvitation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_userIdInviter_fkey" FOREIGN KEY ("userIdInviter") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_userIdInvitee_fkey" FOREIGN KEY ("userIdInvitee") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_channelId_fkey" FOREIGN KEY ("channelId") REFERENCES "Channel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
