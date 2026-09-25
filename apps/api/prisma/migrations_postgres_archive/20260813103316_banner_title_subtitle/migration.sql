-- AlterTable
ALTER TABLE "banners" ADD COLUMN     "subtitle" TEXT,
ADD COLUMN     "title" TEXT,
ALTER COLUMN "imageUrl" DROP NOT NULL;
