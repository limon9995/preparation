// Shared TypeScript contracts between apps/api, apps/mobile, and (later) apps/admin.
// Keep this file framework-free (no Prisma/Nest/RN imports) so every app can consume it directly.

export type ClassTier = 'CLASS_6_TO_8' | 'SSC' | 'HSC';
export type StudentGroup = 'SCIENCE' | 'ARTS' | 'COMMERCE';
export type Medium = 'BANGLA' | 'ENGLISH';
export type CategoryKind = 'CLASS_6_TO_8' | 'SSC' | 'HSC' | 'ADMISSION';
export type BannerLinkType = 'SUBJECT' | 'CATEGORY' | 'EXTERNAL_URL' | 'NONE';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'ADMIN';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface StudentProfileDto {
  classTier: ClassTier;
  group: StudentGroup | null;
  classYear: number;
  medium: Medium;
  avatarUrl: string | null;
}

export interface MeResponse extends AuthUser {
  profile: StudentProfileDto | null;
}

export interface SubjectDto {
  id: string;
  name: string;
  classTier: ClassTier;
  group: StudentGroup | null;
  // The leaf Category (e.g. "SSC > Science") this subject belongs to in the browse tree —
  // nullable only until every row is backfilled (see schema.prisma Subject comment).
  categoryId: string | null;
  order: number;
  isActive: boolean;
  _count: { chapters: number };
}

export interface CategoryDto {
  id: string;
  name: string;
  kind: CategoryKind;
  // Stable slug (e.g. "admission-nursing-bsc") for banners/seed/mobile to reference
  // across environments instead of the cuid.
  code: string | null;
  parentId: string | null;
  order: number;
  children?: CategoryDto[];
}

export interface BannerDto {
  id: string;
  imageUrl: string | null;
  title: string | null;
  subtitle: string | null;
  order: number;
  linkType: BannerLinkType;
  linkTarget: string | null;
  // Present on the Prisma model and returned by the API (admin GET /banners/all shows
  // inactive banners too) but previously missing here — added so the admin panel can
  // type-check the active/inactive badge it renders per banner.
  isActive: boolean;
}

export interface FreeResourceDto {
  id: string;
  title: string;
  url: string;
  order: number;
  // Present on the Prisma model and returned by the API (admin GET /free-resources/all
  // shows inactive resources too) but previously missing here — see BannerDto.isActive.
  isActive: boolean;
}

export type MaterialType = 'PDF' | 'NOTE' | 'LINK' | 'MARKED_BOOK';
export type QuestionOption = 'A' | 'B' | 'C' | 'D';

export interface ChapterListItemDto {
  id: string;
  subjectId: string;
  name: string;
  order: number;
  isActive: boolean;
  _count: { questions: number; cqQuestions: number; studyMaterials: number; videoClasses: number };
}

/// A subject's MCQ/CQ counts, summed across its chapters — the topic-based browse screen's
/// subject-chip data (see SubjectsService.findTopicSummary).
export interface SubjectTopicSummaryDto {
  id: string;
  name: string;
  mcqCount: number;
  cqCount: number;
}

export interface StudyMaterialDto {
  id: string;
  chapterId: string;
  title: string;
  type: MaterialType;
  fileUrl: string;
  order: number;
}

export interface VideoClassDto {
  id: string;
  chapterId: string;
  title: string;
  videoUrl: string;
  durationMinutes: number | null;
  thumbnailUrl: string | null;
  order: number;
}

export interface ChapterDetailDto {
  id: string;
  subjectId: string;
  name: string;
  order: number;
  studyMaterials: StudyMaterialDto[];
  videoClasses: VideoClassDto[];
  _count: { questions: number; cqQuestions: number };
}

export interface QuestionDto {
  id: string;
  chapterId: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: QuestionOption;
  explanation: string | null;
  order: number;
}

export interface ToggleBookmarkResultDto {
  bookmarked: boolean;
}

/// One of a student's saved MCQ questions, with enough chapter/subject context to label it
/// in a "Bookmarked" list without extra round trips.
export interface BookmarkedQuestionDto {
  bookmarkId: string;
  bookmarkedAt: string;
  question: QuestionDto;
  chapterName: string;
  subjectName: string;
}

/// Creative Question (সৃজনশীল প্রশ্ন): a stimulus/passage plus four sub-questions of rising
/// difficulty — ক (knowledge, 1 mark), খ (comprehension, 2 marks), গ (application, 3 marks),
/// ঘ (higher-order, 4 marks). No single "correct option"; each *Answer field is an optional
/// model answer the student reveals to self-check, not something auto-graded.
export interface CqQuestionDto {
  id: string;
  chapterId: string;
  stimulus: string;
  knowledgeQuestion: string;
  knowledgeAnswer: string | null;
  comprehensionQuestion: string;
  comprehensionAnswer: string | null;
  applicationQuestion: string;
  applicationAnswer: string | null;
  higherOrderQuestion: string;
  higherOrderAnswer: string | null;
  order: number;
}

export type ExamType = 'MCQ_PRACTICE' | 'MODEL_TEST' | 'FULL_EXAM' | 'ADMISSION_MCQ' | 'ADMISSION_WRITTEN';
export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED';

export interface ExamListItemDto {
  id: string;
  title: string;
  type: ExamType;
  subjectId: string | null;
  subjectName: string | null;
  chapterId: string | null;
  chapterName: string | null;
  // Set for ADMISSION_MCQ/ADMISSION_WRITTEN exams (an institution's admission paper for one
  // year) instead of subjectId/chapterId.
  institutionUnitId: string | null;
  institutionName: string | null;
  unitName: string | null;
  examDate: string | null;
  durationMinutes: number;
  isPremium: boolean;
  questionCount: number;
}

/// A university (DU, BUP, …) whose past admission papers are archived, browsable via its units.
export interface InstitutionDto {
  id: string;
  name: string;
  logoUrl: string | null;
  order: number;
  isActive: boolean;
  _count: { units: number };
}

/// One admission unit/stream within an Institution (e.g. DU's "Unit A") — the level Exam
/// papers (ADMISSION_MCQ/ADMISSION_WRITTEN) actually attach to.
export interface InstitutionUnitDto {
  id: string;
  institutionId: string;
  name: string;
  order: number;
  isActive: boolean;
  _count: { exams: number };
}

/// A single free-response admission-exam question — one prompt, one optional model answer
/// the student reveals to self-check against (no auto-grading), scoped to an
/// ADMISSION_WRITTEN Exam.
export interface WrittenQuestionDto {
  id: string;
  examId: string;
  text: string;
  answer: string | null;
  order: number;
}

export interface AttemptQuestionDto {
  questionId: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  selectedOption: QuestionOption | null;
}

export interface AttemptStateDto {
  attemptId: string;
  examTitle: string;
  status: AttemptStatus;
  startedAt: string;
  expiresAt: string;
  score?: number | null;
  questions: AttemptQuestionDto[];
}

export interface AttemptResultQuestionDto {
  questionId: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: QuestionOption;
  explanation: string | null;
  selectedOption: QuestionOption | null;
  isCorrect: boolean;
}

export interface AttemptResultDto {
  attemptId: string;
  examTitle: string;
  score: number | null;
  totalMarks: number | null;
  correctCount: number | null;
  wrongCount: number | null;
  skippedCount: number | null;
  submittedAt: string | null;
  questions: AttemptResultQuestionDto[];
}

export interface AttemptSummaryDto {
  attemptId: string;
  examId: string;
  examTitle: string;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  totalMarks: number | null;
}

export type LiveSessionStatus = 'SCHEDULED' | 'LIVE' | 'ENDED';

export interface LiveSessionListItemDto {
  id: string;
  title: string;
  status: LiveSessionStatus;
  subjectName: string | null;
  questionDurationSeconds: number;
  participantCount: number;
  scheduledAt: string;
  startedAt: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  score: number;
}

/** WebSocket payloads — kept here so the mobile client and API gateway agree on shapes. */
export interface LiveQuestionPayload {
  index: number;
  total: number;
  durationSeconds: number;
  startedAt: string;
  questionId: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

export interface LiveQuestionEndedPayload {
  index: number;
  correctOption: QuestionOption;
  leaderboard: LeaderboardEntry[];
}

export interface LiveSessionEndedPayload {
  leaderboard: LeaderboardEntry[];
}

export interface LiveAnswerAckPayload {
  questionId?: string;
  isCorrect?: boolean;
  points?: number;
  totalScore?: number;
  error?: string;
}

export interface LiveStatePayload {
  status: LiveSessionStatus;
  title: string;
  participantCount: number;
  scheduledAt?: string;
  currentQuestion?: (Omit<LiveQuestionPayload, 'startedAt'> & { remainingMs: number }) | null;
  leaderboard?: LeaderboardEntry[];
}

export interface SubjectPerformanceDto {
  subjectId: string;
  subjectName: string;
  attemptCount: number;
  averageScorePercent: number;
}

export type LeagueTier = 'IRON' | 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';

/// "Iron League"-style tier badge (chorcha clone, simplified) — a static score-threshold
/// ladder, not a real weekly-cohort competitive league with promotion/demotion.
export interface LeagueInfoDto {
  tier: LeagueTier;
  nextTierScore: number | null;
  progress: number;
}

export interface MyPerformanceDto {
  totalAttempts: number;
  averageScorePercent: number;
  bestSubject: string | null;
  subjectBreakdown: SubjectPerformanceDto[];
  streakDays: number;
  rank: number | null;
  cohortSize: number;
  totalScore: number;
  league: LeagueInfoDto;
}

export interface LeaderboardEntryDto {
  rank: number;
  userId: string;
  name: string;
  totalScore: number;
  attemptCount: number;
}

// ============================================================================
// Quick Resources (রুটিন / নোটিস) — Phase C
// ============================================================================

export type RoutineType = 'EXAM' | 'CLASS';

export interface RoutineDto {
  id: string;
  type: RoutineType;
  categoryId: string | null;
  title: string;
  boardName: string | null; // set = this row represents an exam board's own routine/announcement ("তথ্য")
  fileUrl: string | null;
  entries: { date: string; subject: string; time: string }[] | null;
  order: number;
  // Present on GET /routines/all (admin panel); the public GET /routines only ever
  // returns active rows in the first place.
  isActive?: boolean;
}

export interface RoutineAdviceDto {
  id: string;
  title: string;
  body: string | null;
  fileUrl: string | null;
  mentorBrandId: string | null;
  order: number;
  isActive?: boolean;
}

export type NoticeCategory = 'GENERAL' | 'SSC' | 'HSC' | 'ADMISSION';

export interface NoticeDto {
  id: string;
  title: string;
  body: string | null;
  fileUrl: string | null;
  category: NoticeCategory;
  order: number;
  publishedAt: string;
  isActive?: boolean;
}

// ============================================================================
// Courses — Phase D. A course is a thin bundle over existing Subjects, not a
// parallel content tree — CourseDetailDto's `subjects` are entry points back
// into the normal chapter/question-bank/exam flow.
// ============================================================================

export interface CourseListItemDto {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  isPremium: boolean;
  isFeatured: boolean;
  price: number | null;
  order: number;
  subjectCount: number;
  // Present on GET /courses/all (admin panel) so the admin can see/toggle it; the public
  // GET /courses and /courses/featured only ever return active rows in the first place.
  isActive?: boolean;
}

export interface CourseDetailDto {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  isPremium: boolean;
  isFeatured: boolean;
  price: number | null;
  order: number;
  isActive: boolean;
  subjects: { subjectId: string; subjectName: string; order: number }[];
}

// ============================================================================
// About / Team / Contact — Phase E
// ============================================================================

export interface TeamMemberDto {
  id: string;
  name: string;
  roleTag: string; // e.g. "Biology Mentor", "Physics Mentor", "Founder / CTO"
  bio: string | null;
  photoUrl: string | null;
  order: number;
  isActive?: boolean;
}

export interface MentorBrandDto {
  id: string;
  name: string;
  subjectTag: string | null;
  logoUrl: string | null;
  fbPageUrl: string | null;
  fbGroupUrl: string | null;
  youtubeUrl: string | null;
  telegramUrl: string | null;
  whatsappUrl: string | null;
  order: number;
  isActive?: boolean;
}

export interface AboutStatsDto {
  description: string | null;
  mcqCount: number;
  studentCount: number;
  cqCount: number;
  courseCount: number;
}

export interface ContactInfoDto {
  address: string | null;
  phone: string | null;
  email: string | null;
  note: string | null;
}

/** Every raw field of the singleton settings row — for the admin panel's settings form,
 * as opposed to AboutStatsDto/ContactInfoDto's computed public shapes. */
export interface AppSettingsDto {
  id: string;
  aboutDescription: string | null;
  mcqCountOverride: number | null;
  studentCountOverride: number | null;
  cqCountOverride: number | null;
  courseCountOverride: number | null;
  contactAddress: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  contactNote: string | null;
  updatedAt: string;
}

// ============================================================================
// Admin panel (apps/admin) — Create/Update input DTOs and admin-only response
// shapes. Grouped here rather than beside each read-DTO so the "admin surface"
// of the API is easy to scan as one block; every entry corresponds to a route
// only reachable with an ADMIN-role JWT.
// ============================================================================

export type AccountStatus = 'ACTIVE' | 'BANNED';

export interface CreateSubjectDto {
  name: string;
  classTier: ClassTier;
  group?: StudentGroup | null;
  categoryId?: string | null;
  order?: number;
  isActive?: boolean;
}
export type UpdateSubjectDto = Partial<CreateSubjectDto>;

export interface CreateCategoryDto {
  name: string;
  kind: CategoryKind;
  code?: string | null;
  parentId?: string | null;
  order?: number;
}
export type UpdateCategoryDto = Partial<CreateCategoryDto>;

export interface CreateChapterDto {
  name: string;
  order?: number;
  isActive?: boolean;
}
export type UpdateChapterDto = Partial<CreateChapterDto>;

export interface CreateStudyMaterialDto {
  title: string;
  type: MaterialType;
  fileUrl: string;
  order?: number;
}
export type UpdateStudyMaterialDto = Partial<CreateStudyMaterialDto>;

export interface CreateVideoClassDto {
  title: string;
  videoUrl: string;
  durationMinutes?: number | null;
  thumbnailUrl?: string | null;
  order?: number;
}
export type UpdateVideoClassDto = Partial<CreateVideoClassDto>;

export interface CreateQuestionDto {
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: QuestionOption;
  explanation?: string | null;
  order?: number;
}
export type UpdateQuestionDto = Partial<CreateQuestionDto>;

export interface CreateCqQuestionDto {
  stimulus: string;
  knowledgeQuestion: string;
  knowledgeAnswer?: string | null;
  comprehensionQuestion: string;
  comprehensionAnswer?: string | null;
  applicationQuestion: string;
  applicationAnswer?: string | null;
  higherOrderQuestion: string;
  higherOrderAnswer?: string | null;
  order?: number;
}
export type UpdateCqQuestionDto = Partial<CreateCqQuestionDto>;

export interface BulkImportRowError {
  row: number;
  errors: string[];
}
export interface BulkImportQuestionsResult {
  chapterId: string;
  totalRows: number;
  importedCount: number;
  skippedCount: number;
  errors: BulkImportRowError[];
}

export interface CreateExamDto {
  title: string;
  type: ExamType;
  subjectId?: string | null;
  chapterId?: string | null;
  institutionUnitId?: string | null;
  examDate?: string | null;
  durationMinutes: number;
  isPremium?: boolean;
}
export type UpdateExamDto = Partial<CreateExamDto>;

export interface CreateInstitutionDto {
  name: string;
  logoUrl?: string | null;
  order?: number;
  isActive?: boolean;
}
export type UpdateInstitutionDto = Partial<CreateInstitutionDto>;

export interface CreateInstitutionUnitDto {
  name: string;
  order?: number;
  isActive?: boolean;
}
export type UpdateInstitutionUnitDto = Partial<CreateInstitutionUnitDto>;

export interface CreateWrittenQuestionDto {
  text: string;
  answer?: string | null;
  order?: number;
}
export type UpdateWrittenQuestionDto = Partial<CreateWrittenQuestionDto>;

/** Replaces an exam's full question set (order + marks) in one call. */
export interface SetExamQuestionsDto {
  questions: { questionId: string; order: number; marks: number }[];
}

export interface AdminAttemptListItemDto {
  attemptId: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  totalMarks: number | null;
}

export interface CreateBannerDto {
  imageUrl?: string | null;
  title?: string | null;
  subtitle?: string | null;
  order?: number;
  linkType?: BannerLinkType;
  linkTarget?: string | null;
  isActive?: boolean;
}
export type UpdateBannerDto = Partial<CreateBannerDto>;

export interface CreateFreeResourceDto {
  title: string;
  url: string;
  order?: number;
  isActive?: boolean;
}
export type UpdateFreeResourceDto = Partial<CreateFreeResourceDto>;

export interface UpdateLiveSessionDto {
  title?: string;
  questionDurationSeconds?: number;
  scheduledAt?: string;
}

export interface UploadResultDto {
  url: string;
  publicId: string;
}

export interface AdminStudentListItemDto {
  userId: string;
  name: string;
  email: string;
  classTier: ClassTier | null;
  group: StudentGroup | null;
  classYear: number | null;
  accountStatus: AccountStatus;
  attemptCount: number;
  createdAt: string;
}

export interface AdminStudentAttemptDto {
  attemptId: string;
  examId: string;
  examTitle: string;
  status: AttemptStatus;
  score: number | null;
  totalMarks: number | null;
  submittedAt: string | null;
}

/** Full profile view for a single student, shown on /students/[id] in the admin panel. */
export interface AdminStudentDetailDto {
  userId: string;
  name: string;
  email: string;
  accountStatus: AccountStatus;
  createdAt: string;
  profile: StudentProfileDto | null;
  performance: MyPerformanceDto;
  attempts: AdminStudentAttemptDto[];
}

/** Admin correction of a student's self-reported profile fields (e.g. wrong classTier picked at onboarding). */
export type AdminUpdateStudentProfileDto = Partial<{
  classTier: ClassTier;
  group: StudentGroup | null;
  classYear: number;
  medium: Medium;
}>;

export interface CreateRoutineDto {
  type: RoutineType;
  categoryId?: string | null;
  title: string;
  boardName?: string | null;
  fileUrl?: string | null;
  entries?: { date: string; subject: string; time: string }[] | null;
  order?: number;
  isActive?: boolean;
}
export type UpdateRoutineDto = Partial<CreateRoutineDto>;

export interface CreateRoutineAdviceDto {
  title: string;
  body?: string | null;
  fileUrl?: string | null;
  mentorBrandId?: string | null;
  order?: number;
  isActive?: boolean;
}
export type UpdateRoutineAdviceDto = Partial<CreateRoutineAdviceDto>;

export interface CreateNoticeDto {
  title: string;
  body?: string | null;
  fileUrl?: string | null;
  category?: NoticeCategory;
  order?: number;
  isActive?: boolean;
}
export type UpdateNoticeDto = Partial<CreateNoticeDto>;

export interface CreateCourseDto {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  isPremium?: boolean;
  isFeatured?: boolean;
  price?: number | null;
  order?: number;
  isActive?: boolean;
}
export type UpdateCourseDto = Partial<CreateCourseDto>;

/** Replaces a course's full linked-subject set (order) in one call, mirroring SetExamQuestionsDto. */
export interface SetCourseSubjectsDto {
  subjects: { subjectId: string; order: number }[];
}

export interface CreateTeamMemberDto {
  name: string;
  roleTag: string;
  bio?: string | null;
  photoUrl?: string | null;
  order?: number;
  isActive?: boolean;
}
export type UpdateTeamMemberDto = Partial<CreateTeamMemberDto>;

export interface CreateMentorBrandDto {
  name: string;
  subjectTag?: string | null;
  logoUrl?: string | null;
  fbPageUrl?: string | null;
  fbGroupUrl?: string | null;
  youtubeUrl?: string | null;
  telegramUrl?: string | null;
  whatsappUrl?: string | null;
  order?: number;
  isActive?: boolean;
}
export type UpdateMentorBrandDto = Partial<CreateMentorBrandDto>;

/** Admin PATCH body for the singleton About/Contact settings row. */
export type UpdateAppSettingsDto = Partial<{
  aboutDescription: string | null;
  mcqCountOverride: number | null;
  studentCountOverride: number | null;
  cqCountOverride: number | null;
  courseCountOverride: number | null;
  contactAddress: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  contactNote: string | null;
}>;

/** Aggregating payload the Home screen renders in one fetch. */
export interface HomeSummaryResponse {
  continueLearning: {
    subjectId: string;
    subjectName: string;
    progressPercent: number;
  } | null;
  upcomingExam: {
    id: string;
    title: string;
    startsAt: string;
  } | null;
  subjectProgress: Array<{
    subjectId: string;
    subjectName: string;
    progressPercent: number;
  }>;
  recommendedPractice: {
    title: string;
    subjectId: string | null;
  } | null;
  performance: {
    rank: number | null;
    streakDays: number;
  };
}
