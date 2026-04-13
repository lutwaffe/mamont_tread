-- AlterTable: add emailTokenExpire to users
ALTER TABLE "users" ADD COLUMN "emailTokenExpire" TIMESTAMP(3);
