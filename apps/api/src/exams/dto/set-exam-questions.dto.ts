// Request body for PUT /exams/:id/questions — replaces an exam's entire question set
// (which questions, in what order, worth how many marks) in a single call. Admin-only.
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsString, Min, ValidateNested } from 'class-validator';

// One entry in the question set: which question, its position, and its point value.
class ExamQuestionInputDto {
  @IsString()
  questionId!: string;

  @IsInt()
  order!: number;

  @IsInt()
  @Min(1)
  marks!: number;
}

// The full replacement list. An empty array is valid (clears the exam's question set).
export class SetExamQuestionsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExamQuestionInputDto)
  questions!: ExamQuestionInputDto[];
}
