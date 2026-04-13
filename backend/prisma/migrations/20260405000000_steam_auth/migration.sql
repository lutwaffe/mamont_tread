-- AlterTable
ALTER TABLE "users"
  ALTER COLUMN "email" DROP NOT NULL,
  ALTER COLUMN "password" DROP NOT NULL,
  ADD COLUMN     "steamId" TEXT,
  ADD COLUMN     "steamUsername" TEXT,
  ADD COLUMN     "steamAvatar" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_steamId_key" ON "users"("steamId");
