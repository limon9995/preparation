// Request body for replacing a course's full linked-subject set in one call — mirrors
// exams' SetExamQuestionsDto "replace the whole set" pattern. Admin only.

import { Type } from 'class-transformer';
import { IsArray, IsInt, IsString, ValidateNested } from 'class-validator';

class CourseSubjectEntry {
  @IsString()
  subjectId!: string;

  @IsInt()
  order!: number;
}

export class SetCourseSubjectsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourseSubjectEntry)
  subjects!: CourseSubjectEntry[];
}
