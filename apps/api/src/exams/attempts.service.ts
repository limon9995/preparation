// Business logic for exam attempts: starting/resuming a timed attempt, saving answers
// as the student works through it, auto-submitting once the time limit expires, and
// scoring the attempt once submitted. All read/write methods that take an attemptId
// are scoped to the owning user via loadOwnedAttempt.
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { QuestionOption } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  // Starts a new timed attempt for an exam, or resumes an existing in-progress one.
  // If a previous in-progress attempt has already expired, it's auto-finalized (scored)
  // first and a fresh attempt is started in its place.
  async startOrResume(examId: string, userId: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      include: { examQuestions: { orderBy: { order: 'asc' }, include: { question: true } } },
    });
    if (!exam) throw new NotFoundException('Exam not found');
    if (exam.examQuestions.length === 0) throw new BadRequestException('This exam has no questions yet');

    const existing = await this.prisma.examAttempt.findFirst({
      where: { examId, userId, status: 'IN_PROGRESS' },
      orderBy: { startedAt: 'desc' },
    });

    let attempt = existing;
    if (attempt && attempt.expiresAt < new Date()) {
      // The previous attempt ran out the clock without an explicit submit — finalize
      // (score) it now so it doesn't linger as IN_PROGRESS, then start a new one below.
      await this.finalize(attempt.id);
      attempt = null;
    }

    if (!attempt) {
      // expiresAt is fixed at creation time based on the exam's duration, so the
      // countdown can't be extended by resuming later.
      attempt = await this.prisma.examAttempt.create({
        data: {
          examId,
          userId,
          expiresAt: new Date(Date.now() + exam.durationMinutes * 60_000),
        },
      });
    }

    const answers = await this.prisma.examAttemptAnswer.findMany({ where: { attemptId: attempt.id } });
    const answersByQuestion = new Map(answers.map((a) => [a.questionId, a.selectedOption]));

    return {
      attemptId: attempt.id,
      examTitle: exam.title,
      status: attempt.status,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      questions: exam.examQuestions.map((eq) => ({
        questionId: eq.question.id,
        text: eq.question.text,
        optionA: eq.question.optionA,
        optionB: eq.question.optionB,
        optionC: eq.question.optionC,
        optionD: eq.question.optionD,
        selectedOption: answersByQuestion.get(eq.question.id) ?? null,
      })),
    };
  }

  // Fetches an attempt's questions and current answers for display. Lazily auto-submits
  // and re-fetches if the time limit has passed since the last check, so the caller
  // never sees a stale IN_PROGRESS attempt whose clock has actually run out.
  async getAttempt(attemptId: string, userId: string) {
    const attempt = await this.loadOwnedAttempt(attemptId, userId);

    if (attempt.status === 'IN_PROGRESS' && attempt.expiresAt < new Date()) {
      await this.finalize(attemptId);
      return this.getAttempt(attemptId, userId);
    }

    const exam = await this.prisma.exam.findUniqueOrThrow({
      where: { id: attempt.examId },
      include: { examQuestions: { orderBy: { order: 'asc' }, include: { question: true } } },
    });
    const answers = await this.prisma.examAttemptAnswer.findMany({ where: { attemptId } });
    const answersByQuestion = new Map(answers.map((a) => [a.questionId, a.selectedOption]));

    return {
      attemptId: attempt.id,
      examTitle: exam.title,
      status: attempt.status,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      score: attempt.score,
      questions: exam.examQuestions.map((eq) => ({
        questionId: eq.question.id,
        text: eq.question.text,
        optionA: eq.question.optionA,
        optionB: eq.question.optionB,
        optionC: eq.question.optionC,
        optionD: eq.question.optionD,
        selectedOption: answersByQuestion.get(eq.question.id) ?? null,
      })),
    };
  }

  // Saves (or clears, if selectedOption is null/undefined) the student's answer for one
  // question. Rejects the write if the attempt is already submitted or has just expired
  // — in the expiry case it auto-finalizes first so the attempt doesn't stay stranded.
  async answerQuestion(attemptId: string, questionId: string, userId: string, selectedOption: QuestionOption | null | undefined) {
    const attempt = await this.loadOwnedAttempt(attemptId, userId);
    if (attempt.status !== 'IN_PROGRESS') throw new BadRequestException('This attempt is already submitted');
    if (attempt.expiresAt < new Date()) {
      await this.finalize(attemptId);
      throw new BadRequestException('Time is up — this attempt has been auto-submitted');
    }

    // upsert: first answer to this question creates the row, later ones just overwrite it.
    await this.prisma.examAttemptAnswer.upsert({
      where: { attemptId_questionId: { attemptId, questionId } },
      create: { attemptId, questionId, selectedOption: selectedOption ?? null },
      update: { selectedOption: selectedOption ?? null },
    });

    return { ok: true };
  }

  // Student-initiated submit: scores the attempt immediately regardless of remaining time.
  async submit(attemptId: string, userId: string) {
    const attempt = await this.loadOwnedAttempt(attemptId, userId);
    if (attempt.status !== 'IN_PROGRESS') throw new BadRequestException('This attempt is already submitted');
    return this.finalize(attemptId);
  }

  // Returns the full scored breakdown of a submitted attempt, including correct answers
  // and explanations — only available once the attempt is no longer in progress.
  async getResult(attemptId: string, userId: string) {
    const attempt = await this.loadOwnedAttempt(attemptId, userId);
    if (attempt.status !== 'SUBMITTED') throw new BadRequestException('This attempt has not been submitted yet');

    const exam = await this.prisma.exam.findUniqueOrThrow({
      where: { id: attempt.examId },
      include: { examQuestions: { orderBy: { order: 'asc' }, include: { question: true } } },
    });
    const answers = await this.prisma.examAttemptAnswer.findMany({ where: { attemptId } });
    const answersByQuestion = new Map(answers.map((a) => [a.questionId, a]));

    return {
      attemptId: attempt.id,
      examTitle: exam.title,
      score: attempt.score,
      totalMarks: attempt.totalMarks,
      correctCount: attempt.correctCount,
      wrongCount: attempt.wrongCount,
      skippedCount: attempt.skippedCount,
      submittedAt: attempt.submittedAt,
      questions: exam.examQuestions.map((eq) => {
        const answer = answersByQuestion.get(eq.question.id);
        return {
          questionId: eq.question.id,
          text: eq.question.text,
          optionA: eq.question.optionA,
          optionB: eq.question.optionB,
          optionC: eq.question.optionC,
          optionD: eq.question.optionD,
          correctOption: eq.question.correctOption,
          explanation: eq.question.explanation,
          selectedOption: answer?.selectedOption ?? null,
          isCorrect: answer?.isCorrect ?? false,
        };
      }),
    };
  }

  // Lists all of the current user's attempts (any status) as a compact summary, newest first.
  async listMine(userId: string) {
    const attempts = await this.prisma.examAttempt.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      include: { exam: true },
    });
    return attempts.map((a) => ({
      attemptId: a.id,
      examId: a.examId,
      examTitle: a.exam.title,
      status: a.status,
      startedAt: a.startedAt,
      submittedAt: a.submittedAt,
      score: a.score,
      totalMarks: a.totalMarks,
    }));
  }

  // Admin-only: lists every attempt on a given exam, across every student, joined with
  // the attempting user's name/email for display in the admin panel. Unlike listMine
  // (and every other method above), this deliberately isn't scoped to a single user.
  async findAllForExam(examId: string) {
    const attempts = await this.prisma.examAttempt.findMany({
      where: { examId },
      orderBy: { startedAt: 'desc' },
      include: { user: true },
    });
    return attempts.map((a) => ({
      attemptId: a.id,
      userId: a.userId,
      userName: a.user.name,
      userEmail: a.user.email,
      status: a.status,
      startedAt: a.startedAt,
      submittedAt: a.submittedAt,
      score: a.score,
      totalMarks: a.totalMarks,
    }));
  }

  // Loads an attempt and enforces ownership — throws 404 if it doesn't exist, 403 if it
  // belongs to a different user. Used by every attempt-scoped method above to prevent
  // one student from reading or editing another's attempt.
  private async loadOwnedAttempt(attemptId: string, userId: string) {
    const attempt = await this.prisma.examAttempt.findUnique({ where: { id: attemptId } });
    if (!attempt) throw new NotFoundException('Attempt not found');
    if (attempt.userId !== userId) throw new ForbiddenException('This is not your attempt');
    return attempt;
  }

  /** Computes and persists the final score for an attempt. Idempotent-ish: safe to call once. */
  private async finalize(attemptId: string) {
    const attempt = await this.prisma.examAttempt.findUniqueOrThrow({ where: { id: attemptId } });
    const examQuestions = await this.prisma.examQuestion.findMany({
      where: { examId: attempt.examId },
      include: { question: true },
    });
    const answers = await this.prisma.examAttemptAnswer.findMany({ where: { attemptId } });
    const answersByQuestion = new Map(answers.map((a) => [a.questionId, a]));

    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    let score = 0;
    // Each exam question can carry its own marks value, so total marks is a sum, not a
    // fixed count — scoring below awards those marks per question, not a flat point each.
    const totalMarks = examQuestions.reduce((sum, eq) => sum + eq.marks, 0);

    for (const eq of examQuestions) {
      const answer = answersByQuestion.get(eq.questionId);
      if (!answer || !answer.selectedOption) {
        // Never answered (or explicitly cleared) — counts as skipped, not wrong.
        skippedCount++;
        continue;
      }
      const isCorrect = answer.selectedOption === eq.question.correctOption;
      if (isCorrect) {
        correctCount++;
        score += eq.marks;
      } else {
        // No negative marking: a wrong answer costs nothing beyond not earning marks.
        wrongCount++;
      }
      // Persist per-answer correctness so getResult can show it without recomputing.
      await this.prisma.examAttemptAnswer.update({ where: { id: answer.id }, data: { isCorrect } });
    }

    // Flip the attempt to SUBMITTED with the tallied results — this is what locks it
    // out of further answerQuestion/submit calls.
    return this.prisma.examAttempt.update({
      where: { id: attemptId },
      data: { status: 'SUBMITTED', submittedAt: new Date(), score, correctCount, wrongCount, skippedCount, totalMarks },
    });
  }
}
