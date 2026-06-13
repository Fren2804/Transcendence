-- Migration adjusted: only create role table and add roleId to existing UserChannel

-- Create Roles table for channel memberships
CREATE TABLE IF NOT EXISTS "RolesUserChannel" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "RolesUserChannel_pkey" PRIMARY KEY ("id")
);

-- Create unique index on role name
CREATE UNIQUE INDEX IF NOT EXISTS "RolesUserChannel_name_key" ON "RolesUserChannel"("name");

-- Add roleId column to existing UserChannel (if not present)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name='UserChannel' AND column_name='roleId'
    ) THEN
        ALTER TABLE "UserChannel" ADD COLUMN "roleId" INTEGER;
    END IF;
END$$;

-- Create index for the roleId column
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE c.relname = 'UserChannel_roleId_idx'
    ) THEN
        CREATE INDEX "UserChannel_roleId_idx" ON "UserChannel"("roleId");
    END IF;
END$$;

-- Add foreign key from UserChannel.roleId to RolesUserChannel.id (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'UserChannel_roleId_fkey'
    ) THEN
        ALTER TABLE "UserChannel" ADD CONSTRAINT "UserChannel_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "RolesUserChannel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END$$;
