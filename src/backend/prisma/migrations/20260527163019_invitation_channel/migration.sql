/*
  Warnings:

  - A unique constraint covering the columns `[typeId,userIdInviter,userIdInvitee,channelId]` on the table `Invitation` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Invitation_typeId_userIdInviter_userIdInvitee_key";

-- DropIndex
DROP INDEX "UserChannel_roleId_idx";

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_typeId_userIdInviter_userIdInvitee_channelId_key" ON "Invitation"("typeId", "userIdInviter", "userIdInvitee", "channelId");
