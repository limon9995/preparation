-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ExamType" ADD VALUE 'ADMISSION_MCQ';
ALTER TYPE "ExamType" ADD VALUE 'ADMISSION_WRITTEN';

-- AlterTable
ALTER TABLE "exams" ADD COLUMN     "examDate" TIMESTAMP(3),
ADD COLUMN     "institutionUnitId" TEXT;

-- CreateTable
CREATE TABLE "institutions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "institutions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "institution_units" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "institution_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "written_questions" (
    "id" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "answer" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "written_questions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "institution_units_institutionId_idx" ON "institution_units"("institutionId");

-- CreateIndex
CREATE INDEX "written_questions_examId_idx" ON "written_questions"("examId");

-- CreateIndex
CREATE INDEX "exams_institutionUnitId_idx" ON "exams"("institutionUnitId");

-- AddForeignKey
ALTER TABLE "exams" ADD CONSTRAINT "exams_institutionUnitId_fkey" FOREIGN KEY ("institutionUnitId") REFERENCES "institution_units"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "institution_units" ADD CONSTRAINT "institution_units_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "written_questions" ADD CONSTRAINT "written_questions_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
