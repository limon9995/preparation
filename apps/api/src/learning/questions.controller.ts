// REST endpoints for the chapter-scoped practice question bank (not to be confused with exam
// attempts, which track a student's own answers/scoring — this is the raw question bank).
// Listing stays public; create/update/delete/bulk-import are admin-only for the admin panel.
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as Papa from 'papaparse';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  // Lists all questions in a chapter, in display order. Public.
  @Get('chapters/:chapterId/questions')
  findByChapter(@Param('chapterId') chapterId: string) {
    return this.questionsService.findByChapter(chapterId);
  }

  // Creates a single question under a chapter. Admin-only.
  @Roles('ADMIN')
  @Post('chapters/:chapterId/questions')
  create(@Param('chapterId') chapterId: string, @Body() dto: CreateQuestionDto) {
    return this.questionsService.create(chapterId, dto);
  }

  // Bulk-imports questions from an uploaded CSV file. Admin-only. Expects a
  // multipart/form-data request with the file under field name "file", with columns
  // `text, optionA, optionB, optionC, optionD, correctOption, explanation` (explanation
  // optional/blank-able). This is the primary content-entry path the admin panel's
  // "import questions" screen drives — it lets an admin populate a whole chapter's
  // question bank from a spreadsheet instead of typing each question in by hand.
  // NOTE: CSV only — XLSX support was deliberately not added due to an unpatched
  // vulnerability in the `xlsx` npm package.
  @Roles('ADMIN')
  @Post('chapters/:chapterId/questions/bulk-import')
  @UseInterceptors(FileInterceptor('file'))
  async bulkImport(@Param('chapterId') chapterId: string, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded (expected multipart/form-data field "file")');
    }

    // Parse the CSV text into row objects keyed by header column name.
    const csvText = file.buffer.toString('utf-8');
    const parsed = Papa.parse<Record<string, string>>(csvText, { header: true, skipEmptyLines: true });

    return this.questionsService.bulkImport(chapterId, parsed.data);
  }

  // Updates a question. Admin-only.
  @Roles('ADMIN')
  @Patch('questions/:id')
  update(@Param('id') id: string, @Body() dto: UpdateQuestionDto) {
    return this.questionsService.update(id, dto);
  }

  // Deletes a question. Admin-only.
  @Roles('ADMIN')
  @Delete('questions/:id')
  remove(@Param('id') id: string) {
    return this.questionsService.remove(id);
  }
}
