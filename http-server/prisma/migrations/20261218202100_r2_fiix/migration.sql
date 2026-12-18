-- AlterTable
ALTER TABLE "chats" ALTER COLUMN "picture" SET DEFAULT 'grouppicture/people.png';

-- AlterTable
ALTER TABLE "email_codes" ALTER COLUMN "due_until" SET DEFAULT now() + interval '5 minutes' ;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "picture" SET DEFAULT 'pfp/default-avatar-icon-of-social-media-user-vector.jpg';
