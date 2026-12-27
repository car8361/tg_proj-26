-- AlterTable
ALTER TABLE "Chat_file" ALTER COLUMN "path" DROP NOT NULL;

-- AlterTable
ALTER TABLE "email_codes" ALTER COLUMN "due_until" SET DEFAULT now() + interval '5 minutes' ;
