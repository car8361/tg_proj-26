-- AlterTable
ALTER TABLE "email_codes" ALTER COLUMN "due_until" SET DEFAULT now() + interval '5 minutes' ;

-- CreateTable
CREATE TABLE "Chat_file" (
    "id" BIGSERIAL NOT NULL,
    "chat_id" BIGINT NOT NULL,
    "chat_message_id" BIGINT,
    "path" TEXT NOT NULL,

    CONSTRAINT "Chat_file_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Chat_file" ADD CONSTRAINT "Chat_file_chat_message_id_fkey" FOREIGN KEY ("chat_message_id") REFERENCES "chat_messages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chat_file" ADD CONSTRAINT "Chat_file_chat_id_fkey" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE CASCADE ON UPDATE CASCADE;
