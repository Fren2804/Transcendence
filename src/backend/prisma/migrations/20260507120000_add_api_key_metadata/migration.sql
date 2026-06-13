-- AlterTable
ALTER TABLE "ApiKey" ADD COLUMN "name" TEXT NOT NULL DEFAULT 'Unnamed Key';
ALTER TABLE "ApiKey" ADD COLUMN "prefix" TEXT;
ALTER TABLE "ApiKey" ADD COLUMN "revokedAt" TIMESTAMP(3);
ALTER TABLE "ApiKey" ADD COLUMN "lastUsedAt" TIMESTAMP(3);

-- Backfill a unique prefix for existing rows before enforcing the constraint.
UPDATE "ApiKey"
SET "prefix" = SUBSTRING(MD5("id") FROM 1 FOR 8)
WHERE "prefix" IS NULL;

ALTER TABLE "ApiKey" ALTER COLUMN "prefix" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ApiKey_prefix_key" ON "ApiKey"("prefix");
CREATE INDEX "ApiKey_prefix_idx" ON "ApiKey"("prefix");