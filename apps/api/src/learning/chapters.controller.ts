// REST endpoints for chapters and their nested content (study materials, video classes).
// Listing/detail routes stay public (used by the student app); create/update/delete routes
// are admin-only and power the admin panel's curriculum management screens.
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ChaptersService } from './chapters.service';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { UpdateChapterDto } from './dto/update-chapter.dto';
import { CreateStudyMaterialDto } from './dto/create-study-material.dto';
import { UpdateStudyMaterialDto } from './dto/update-study-material.dto';
import { CreateVideoClassDto } from './dto/create-video-class.dto';
import { UpdateVideoClassDto } from './dto/update-video-class.dto';

// Guards run on every route here; RolesGuard only enforces on routes carrying @Roles(...),
// so the plain @Get routes below stay public while the mutating routes require ADMIN.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class ChaptersController {
  constructor(private readonly chaptersService: ChaptersService) {}

  // Lists all chapters belonging to a subject, in display order. Only active chapters — a
  // chapter an admin has disabled stays in the database (with its materials/videos/
  // questions intact) but is invisible here. Public.
  @Get('subjects/:subjectId/chapters')
  findBySubject(@Param('subjectId') subjectId: string) {
    return this.chaptersService.findBySubject(subjectId);
  }

  // Same as above, but includes disabled chapters too — the admin panel's list view.
  // Admin-only.
  @Roles('ADMIN')
  @Get('subjects/:subjectId/chapters/all')
  findAllBySubjectForAdmin(@Param('subjectId') subjectId: string) {
    return this.chaptersService.findAllBySubjectForAdmin(subjectId);
  }

  // Fetches a single chapter with its study materials and video classes. Public.
  @Get('chapters/:chapterId')
  findOne(@Param('chapterId') chapterId: string) {
    return this.chaptersService.findOne(chapterId);
  }

  // Creates a new chapter under a subject. Admin-only.
  @Roles('ADMIN')
  @Post('subjects/:subjectId/chapters')
  create(@Param('subjectId') subjectId: string, @Body() dto: CreateChapterDto) {
    return this.chaptersService.create(subjectId, dto);
  }

  // Updates a chapter's name/order. Admin-only.
  @Roles('ADMIN')
  @Patch('chapters/:id')
  update(@Param('id') id: string, @Body() dto: UpdateChapterDto) {
    return this.chaptersService.update(id, dto);
  }

  // Deletes a chapter (cascades to its materials/videos/questions). Admin-only.
  @Roles('ADMIN')
  @Delete('chapters/:id')
  remove(@Param('id') id: string) {
    return this.chaptersService.remove(id);
  }

  // Creates a study material (PDF/note/link) under a chapter. Admin-only.
  @Roles('ADMIN')
  @Post('chapters/:chapterId/study-materials')
  createStudyMaterial(@Param('chapterId') chapterId: string, @Body() dto: CreateStudyMaterialDto) {
    return this.chaptersService.createStudyMaterial(chapterId, dto);
  }

  // Updates a study material. Admin-only.
  @Roles('ADMIN')
  @Patch('study-materials/:id')
  updateStudyMaterial(@Param('id') id: string, @Body() dto: UpdateStudyMaterialDto) {
    return this.chaptersService.updateStudyMaterial(id, dto);
  }

  // Deletes a study material. Admin-only.
  @Roles('ADMIN')
  @Delete('study-materials/:id')
  removeStudyMaterial(@Param('id') id: string) {
    return this.chaptersService.removeStudyMaterial(id);
  }

  // Creates a video class under a chapter. Admin-only.
  @Roles('ADMIN')
  @Post('chapters/:chapterId/video-classes')
  createVideoClass(@Param('chapterId') chapterId: string, @Body() dto: CreateVideoClassDto) {
    return this.chaptersService.createVideoClass(chapterId, dto);
  }

  // Updates a video class. Admin-only.
  @Roles('ADMIN')
  @Patch('video-classes/:id')
  updateVideoClass(@Param('id') id: string, @Body() dto: UpdateVideoClassDto) {
    return this.chaptersService.updateVideoClass(id, dto);
  }

  // Deletes a video class. Admin-only.
  @Roles('ADMIN')
  @Delete('video-classes/:id')
  removeVideoClass(@Param('id') id: string) {
    return this.chaptersService.removeVideoClass(id);
  }
}
