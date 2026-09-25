-- CreateTable
CREATE TABLE "cq_questions" (
    "id" TEXT NOT NULL,
    "chapterId" TEXT NOT NULL,
    "stimulus" TEXT NOT NULL,
    "knowledgeQuestion" TEXT NOT NULL,
    "knowledgeAnswer" TEXT,
    "comprehensionQuestion" TEXT NOT NULL,
    "comprehensionAnswer" TEXT,
    "applicationQuestion" TEXT NOT NULL,
    "applicationAnswer" TEXT,
    "higherOrderQuestion" TEXT NOT NULL,
    "higherOrderAnswer" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "cq_questions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cq_questions_chapterId_idx" ON "cq_questions"("chapterId");

-- AddForeignKey
ALTER TABLE "cq_questions" ADD CONSTRAINT "cq_questions_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "chapters"("id") ON DELETE CASCADE ON UPDATE CASCADE;
