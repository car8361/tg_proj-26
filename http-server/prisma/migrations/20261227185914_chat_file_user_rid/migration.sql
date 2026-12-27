/*
  Warnings:

  - Added the required column `user_id` to the `Chat_file` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Chat_file" ADD COLUMN     "user_id" BIGINT NOT NULL;

-- AlterTable
ALTER TABLE "email_codes" ALTER COLUMN "due_until" SET DEFAULT now() + interval '5 minutes' ;
