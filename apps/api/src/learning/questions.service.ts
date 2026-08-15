// Data access for the practice question bank, scoped by chapter: public read access plus
// admin-only single-question CRUD and CSV bulk-import used by the admin panel.
import { Injectable, NotFoundException } from '@nestjs/common';
import { QuestionOption } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { BulkImportQuestionsResult, BulkImportRowError } from './dto/bulk-import-questions-result.dto';

// Columns expected in an uploaded bulk-import CSV, in order. `explanation` may be blank.
const REQUIRED_TEXT_COLUMNS = ['text', 'optionA', 'optionB', 'optionC', 'optionD'] as const;
const VALID_OPTIONS = new Set(['A', 'B', 'C', 'D']);

// One row of parsed CSV data, as produced by Papa.parse({ header: true }) — every cell
// comes through as a string (or undefined if the column was missing entirely).
interface RawCsvRow {
  text?: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctOption?: string;
  explanation?: string;
  [key: string]: unknown;
}

// A row that passed validation, ready to be written via createMany.
interface ValidatedRow {
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: QuestionOption;
  explanation: string | null;
}

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  // Lists a chapter's questions in display order.
  findByChapter(chapterId: string) {
    return this.prisma.question.findMany({
      where: { chapterId },
      orderBy: { order: 'asc' },
    });
  }

  // Admin: creates a single question under a chapter, appended after existing ones unless
  // an explicit order is given.
  async create(chapterId: string, dto: CreateQuestionDto) {
    await this.assertChapterExists(chapterId);
    const order = dto.order ?? (await this.nextOrder(chapterId));
    return this.prisma.question.create({
      data: {
        chapterId,
        text: dto.text,
        optionA: dto.optionA,
        optionB: dto.optionB,
        optionC: dto.optionC,
        optionD: dto.optionD,
        correctOption: dto.correctOption,
        explanation: dto.explanation ?? null,
        order,
      },
    });
  }

  // Admin: partially updates a question. 404s if it doesn't exist.
  async update(id: string, dto: UpdateQuestionDto) {
    const existing = await this.prisma.question.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Question not found');
    return this.prisma.question.update({ where: { id }, data: dto });
  }

  // Admin: deletes a question.
  async remove(id: string) {
    const existing = await this.prisma.question.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Question not found');
    await this.prisma.question.delete({ where: { id } });
    return { ok: true };
  }

  // Admin: bulk-imports questions from parsed CSV rows (already header-mapped by
  // Papa.parse in the controller). Validates every row in memory, imports only the valid
  // ones in a single createMany call, and reports per-row errors for the rest so the
  // admin panel can show the client exactly what to fix in their spreadsheet.
  async bulkImport(chapterId: string, rows: unknown[]): Promise<BulkImportQuestionsResult> {
    await this.assertChapterExists(chapterId);

    const errors: BulkImportRowError[] = [];
    const validRows: ValidatedRow[] = [];

    // Validate every row, collecting errors instead of throwing so one bad row doesn't
    // block the rest of a large CSV from importing.
    rows.forEach((raw, index) => {
      const rowNumber = index + 1; // 1-based, excludes the header row (Papa.parse already strips it)
      const rowErrors = this.validateRow(raw);
      if (rowErrors.length > 0) {
        errors.push({ row: rowNumber, errors: rowErrors });
        return;
      }

      const row = raw as RawCsvRow;
      validRows.push({
        text: row.text!.trim(),
        optionA: row.optionA!.trim(),
        optionB: row.optionB!.trim(),
        optionC: row.optionC!.trim(),
        optionD: row.optionD!.trim(),
        correctOption: row.correctOption!.trim().toUpperCase() as QuestionOption,
        explanation: row.explanation && row.explanation.trim().length > 0 ? row.explanation.trim() : null,
      });
    });

    // Assign order values continuing on from whatever's already in the chapter, so
    // imported questions append after existing ones rather than colliding at 0.
    let nextOrder = await this.nextOrder(chapterId);
    const data = validRows.map((row) => ({ chapterId, ...row, order: nextOrder++ }));

    if (data.length > 0) {
      await this.prisma.question.createMany({ data });
    }

    return {
      chapterId,
      totalRows: rows.length,
      importedCount: data.length,
      skippedCount: errors.length,
      errors,
    };
  }

  // Validates a single raw CSV row: text/optionA-D must be non-empty strings, correctOption
  // must be A/B/C/D (case-insensitive). Returns a list of human-readable problems, empty if valid.
  private validateRow(raw: unknown): string[] {
    const problems: string[] = [];
    if (typeof raw !== 'object' || raw === null) {
      return ['Row is not a valid CSV record'];
    }
    const row = raw as RawCsvRow;

    for (const column of REQUIRED_TEXT_COLUMNS) {
      const value = row[column];
      if (typeof value !== 'string' || value.trim().length === 0) {
        problems.push(`${column} is required`);
      }
    }

    const correctOption = typeof row.correctOption === 'string' ? row.correctOption.trim().toUpperCase() : '';
    if (!VALID_OPTIONS.has(correctOption)) {
      problems.push('correctOption must be one of A, B, C, D');
    }

    return problems;
  }

  // Computes the next `order` value for a new question in a chapter, continuing from the
  // current highest order (rather than always appending at count, which would collide if
  // rows were ever deleted/reordered out of sequence).
  private async nextOrder(chapterId: string): Promise<number> {
    const last = await this.prisma.question.findFirst({
      where: { chapterId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    return (last?.order ?? -1) + 1;
  }

  // Shared existence check before creating/importing questions under a chapter.
  private async assertChapterExists(chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({ where: { id: chapterId } });
    if (!chapter) throw new NotFoundException('Chapter not found');
    return chapter;
  }
}
