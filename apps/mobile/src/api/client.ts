// Thin REST client for the PrepStation API: a typed `api.*` method per endpoint, all routed
// through a single `request()` helper that attaches the bearer token and normalizes errors.
import type {
  AboutStatsDto,
  AttemptResultDto,
  AttemptStateDto,
  AttemptSummaryDto,
  AuthTokens,
  BannerDto,
  BookmarkedQuestionDto,
  CategoryDto,
  ChapterDetailDto,
  ChapterListItemDto,
  ContactInfoDto,
  CqQuestionDto,
  ExamListItemDto,
  FreeResourceDto,
  HomeSummaryResponse,
  InstitutionDto,
  InstitutionUnitDto,
  LeaderboardEntryDto,
  LiveSessionListItemDto,
  MeResponse,
  CourseDetailDto,
  CourseListItemDto,
  MentorBrandDto,
  MyPerformanceDto,
  NoticeDto,
  QuestionDto,
  QuestionOption,
  RoutineAdviceDto,
  RoutineDto,
  RoutineType,
  StudentProfileDto,
  SubjectDto,
  SubjectTopicSummaryDto,
  TeamMemberDto,
  ToggleBookmarkResultDto,
  WrittenQuestionDto,
} from '@prepstation/shared-types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api';

// Error type thrown for any non-2xx response, carrying the HTTP status so callers
// can branch on it (e.g. treat 401 differently from 400) without parsing messages.
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

// These two hooks are set once at app startup via configureApiClient() rather than
// imported directly from the auth store, so this module has no dependency on the
// store module (importing it here would create a require cycle: store -> api -> store).
type TokenGetter = () => string | null;
let getAccessToken: TokenGetter = () => null;
let onUnauthorized: () => void = () => {};

/** Wired once from the auth store so this module never imports the store directly (avoids a require cycle). */
export function configureApiClient(deps: { getAccessToken: TokenGetter; onUnauthorized: () => void }) {
  getAccessToken = deps.getAccessToken;
  onUnauthorized = deps.onUnauthorized;
}

// Core fetch wrapper used by every method in `api`. Attaches JSON headers and (when `auth`
// is true) the current bearer token, then normalizes failures into ApiError. On a 401 for
// an authenticated call it fires `onUnauthorized` (wired to the auth store) so the app can
// react — e.g. sign the user out — before the caller even sees the thrown error.
async function request<T>(path: string, options: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (auth) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  // fetch() itself throws (rather than resolving with a response) when the request never
  // reaches the server at all — wrong/unreachable host, no network, server down. Without
  // this, that raw TypeError isn't an ApiError, so every screen's `e instanceof ApiError`
  // check falls through to a generic "Something went wrong" with no way to tell "your
  // password is wrong" apart from "the app can't reach the server". Status 0 flags it as
  // a connectivity failure rather than a real HTTP response.
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  if (res.status === 401 && auth) {
    onUnauthorized();
  }

  if (!res.ok) {
    // Best-effort parse of a server-provided error message; falls back to a generic
    // status-based message if the error body isn't JSON (or there's no body at all).
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.message ?? `Request failed with status ${res.status}`, res.status);
  }

  // 204 No Content has no body to parse.
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// Public API surface: one typed method per backend endpoint, each just shaping the
// path/body for request(). Kept as a flat object so call sites read as `api.getExams(...)`.
export const api = {
  register: (email: string, password: string, name: string) =>
    request<AuthTokens>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, name }) }, false),

  login: (email: string, password: string) =>
    request<AuthTokens>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }, false),

  refresh: (refreshToken: string) =>
    request<AuthTokens>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }, false),

  getMe: () => request<MeResponse>('/me'),

  updateProfile: (profile: Omit<StudentProfileDto, 'avatarUrl'> & { avatarUrl?: string }) =>
    request<StudentProfileDto>('/me/profile', { method: 'PATCH', body: JSON.stringify(profile) }),

  getSubjects: (classTier: string, group?: string | null) =>
    request<SubjectDto[]>(`/subjects?classTier=${classTier}${group ? `&group=${group}` : ''}`),

  // Subjects for a specific leaf category (e.g. "SSC > Science", "Admission > Nursing >
  // BSc Nursing") — the browse-tree drill-down, as opposed to getSubjects()'s
  // profile-personalized lookup.
  getSubjectsByCategory: (categoryId: string) => request<SubjectDto[]>(`/subjects?categoryId=${categoryId}`),

  // classTier narrows the tree to that tier's branch (its children, already flattened to
  // the top level server-side) instead of the whole Class 6-8/SSC/HSC/Admission tree — the
  // Home screen passes the signed-in student's own profile tier so they only ever see their
  // own tier's content, never every tier at once. group narrows one level further (SSC/HSC
  // students' own Science/Arts/Commerce), same reasoning.
  getCategories: (classTier?: string, group?: string | null) => {
    const params = new URLSearchParams();
    if (classTier) params.set('classTier', classTier);
    if (group) params.set('group', group);
    const qs = params.toString();
    return request<CategoryDto[]>(`/categories${qs ? `?${qs}` : ''}`);
  },

  // One level of a category's children, fetched lazily as the student drills down.
  // Empty array = leaf, meaning the caller should fetch subjects for this categoryId instead.
  getCategoryChildren: (categoryId: string) => request<CategoryDto[]>(`/categories/${categoryId}/children`),

  getBanners: () => request<BannerDto[]>('/banners'),

  getFreeResources: () => request<FreeResourceDto[]>('/free-resources'),

  getRoutines: (type?: RoutineType, categoryId?: string) => {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (categoryId) params.set('categoryId', categoryId);
    const qs = params.toString();
    return request<RoutineDto[]>(`/routines${qs ? `?${qs}` : ''}`);
  },

  getRoutineAdvice: () => request<RoutineAdviceDto[]>('/routine-advice'),

  getNotices: () => request<NoticeDto[]>('/notices'),

  // classTier/group narrow to courses with at least one linked subject in that tier (see
  // getCategories above for why) — the Home screen passes the student's own profile.
  getCourses: (classTier?: string, group?: string | null) =>
    request<CourseListItemDto[]>(`/courses${classTier ? `?classTier=${classTier}${group ? `&group=${group}` : ''}` : ''}`),

  getFeaturedCourses: (classTier?: string, group?: string | null) =>
    request<CourseListItemDto[]>(`/courses/featured${classTier ? `?classTier=${classTier}${group ? `&group=${group}` : ''}` : ''}`),

  getCourse: (id: string) => request<CourseDetailDto>(`/courses/${id}`),

  getTeam: () => request<TeamMemberDto[]>('/team'),

  getMentorBrands: () => request<MentorBrandDto[]>('/mentor-brands'),

  getAboutStats: () => request<AboutStatsDto>('/settings/about'),

  getContactInfo: () => request<ContactInfoDto>('/settings/contact'),

  getHomeSummary: () => request<HomeSummaryResponse>('/home/summary'),

  getChapters: (subjectId: string) => request<ChapterListItemDto[]>(`/subjects/${subjectId}/chapters`),

  getChapter: (chapterId: string) => request<ChapterDetailDto>(`/chapters/${chapterId}`),

  getQuestions: (chapterId: string) => request<QuestionDto[]>(`/chapters/${chapterId}/questions`),

  // CQ (Creative Question) browse lists — chapter-scoped for Practice Mode, subject-scoped
  // (spanning every chapter) for Exam Mode, mirroring the MCQ Practice/Model Test scoping.
  getCqQuestionsByChapter: (chapterId: string) => request<CqQuestionDto[]>(`/chapters/${chapterId}/cq-questions`),
  getCqQuestionsBySubject: (subjectId: string) => request<CqQuestionDto[]>(`/subjects/${subjectId}/cq-questions`),

  // "টপিক ভিত্তিক প্রশ্ন" browse: each subject's MCQ+CQ counts, for the subject-chip row.
  getSubjectTopicSummary: (classTier: string, group?: string | null) =>
    request<SubjectTopicSummaryDto[]>(`/subjects/topic-summary?classTier=${classTier}${group ? `&group=${group}` : ''}`),

  getExams: (classTier: string, group?: string | null) =>
    request<ExamListItemDto[]>(`/exams?classTier=${classTier}${group ? `&group=${group}` : ''}`),

  // "মডেল টেস্ট" hub tab: every Model Test exam for the student's own class tier/group.
  getModelTests: (classTier: string, group?: string | null) =>
    request<ExamListItemDto[]>(`/exams?type=MODEL_TEST&classTier=${classTier}${group ? `&group=${group}` : ''}`),

  // The "3 modes" leaf screen's filtered lookup — Practice Mode scopes to a chapter's own
  // exam, Exam Mode scopes to the whole subject's Model Test — as opposed to getExams()'s
  // profile-personalized list on the Exam tab's own landing screen.
  getExamsFiltered: (filters: { subjectId?: string; chapterId?: string; institutionUnitId?: string; type?: string }) => {
    const params = new URLSearchParams();
    if (filters.subjectId) params.set('subjectId', filters.subjectId);
    if (filters.chapterId) params.set('chapterId', filters.chapterId);
    if (filters.institutionUnitId) params.set('institutionUnitId', filters.institutionUnitId);
    if (filters.type) params.set('type', filters.type);
    return request<ExamListItemDto[]>(`/exams?${params.toString()}`);
  },

  // Institution admission archive ("প্রতিষ্ঠান ভিত্তিক"): Institution -> InstitutionUnit ->
  // Exam papers (ADMISSION_MCQ reuses the normal scored attempt flow, ADMISSION_WRITTEN
  // uses getWrittenQuestions below).
  getInstitutions: () => request<InstitutionDto[]>('/institutions'),
  getInstitutionUnits: (institutionId: string) => request<InstitutionUnitDto[]>(`/institutions/${institutionId}/units`),
  getWrittenQuestions: (examId: string) => request<WrittenQuestionDto[]>(`/exams/${examId}/written-questions`),

  startAttempt: (examId: string) => request<AttemptStateDto>(`/exams/${examId}/attempts`, { method: 'POST' }),

  getAttempt: (attemptId: string) => request<AttemptStateDto>(`/attempts/${attemptId}`),

  answerQuestion: (attemptId: string, questionId: string, selectedOption: QuestionOption | null) =>
    request<{ ok: true }>(`/attempts/${attemptId}/answers/${questionId}`, {
      method: 'PUT',
      body: JSON.stringify({ selectedOption }),
    }),

  submitAttempt: (attemptId: string) => request<unknown>(`/attempts/${attemptId}/submit`, { method: 'POST' }),

  getAttemptResult: (attemptId: string) => request<AttemptResultDto>(`/attempts/${attemptId}/result`),

  getMyAttempts: () => request<AttemptSummaryDto[]>('/attempts'),

  getLiveSessions: () => request<LiveSessionListItemDto[]>('/live-sessions'),

  startLiveSession: (sessionId: string) => request<{ ok: true }>(`/live-sessions/${sessionId}/start`, { method: 'POST' }),

  getMyPerformance: () => request<MyPerformanceDto>('/me/performance'),

  getLeaderboard: (classTier?: string, group?: string | null) =>
    request<LeaderboardEntryDto[]>(
      `/leaderboard?${classTier ? `classTier=${classTier}` : ''}${group ? `&group=${group}` : ''}`,
    ),

  toggleBookmark: (questionId: string) =>
    request<ToggleBookmarkResultDto>(`/questions/${questionId}/bookmark`, { method: 'POST' }),

  getBookmarks: () => request<BookmarkedQuestionDto[]>('/me/bookmarks'),
};
