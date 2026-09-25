// Maps subject names to a color + icon pair used throughout the UI (subject cards, chips,
// chapter headers, etc.) so each subject reads as visually distinct and consistent.
import type { Ionicons } from '@expo/vector-icons';
import { darken } from './tokens';

// One subject's visual identity: an accent color, a light tint of it (for backgrounds),
// an Ionicons glyph, and a diagonal gradient pair (for the subject-card grid) — the
// gradient's second stop is computed from `color` rather than hand-picked, see darken().
export interface SubjectVisual {
  color: string;
  light: string;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: [string, string];
}

// Wraps a bare { color, light, icon } triple with its derived `gradient`, so the tables
// below stay focused on the one hex each subject actually needs to pick. Darken ratio
// pushed from 0.35 to 0.42 for a punchier, more saturated second stop (bold/vibrant pass).
function v(color: string, light: string, icon: keyof typeof Ionicons.glyphMap): SubjectVisual {
  return { color, light, icon, gradient: [color, darken(color, 0.42)] };
}

// Keyword-matched so it works across SSC/HSC papers ("Physics 1st Paper", "Physics 2nd Paper", …)
// without needing a backend field. Falls back to a deterministic hash-based color for anything
// not covered here (new subjects still look intentional, never grey/default).
const VISUALS_BY_KEYWORD: { keyword: string; visual: SubjectVisual }[] = [
  { keyword: 'physics', visual: v('#2563EB', '#E8EFFD', 'planet-outline') },
  { keyword: 'chemistry', visual: v('#0D9488', '#E1F5F2', 'flask-outline') },
  { keyword: 'biology', visual: v('#16A34A', '#E5F6EA', 'leaf-outline') },
  { keyword: 'higher math', visual: v('#7C3AED', '#EFE7FC', 'infinite-outline') },
  { keyword: 'math', visual: v('#7C3AED', '#EFE7FC', 'calculator-outline') },
  { keyword: 'bangla', visual: v('#DC2626', '#FBE7E7', 'book-outline') },
  { keyword: 'english', visual: v('#EA580C', '#FDECDF', 'language-outline') },
  { keyword: 'ict', visual: v('#4F46E5', '#E9E7FB', 'laptop-outline') },
  { keyword: 'general science', visual: v('#0891B2', '#E1F3F7', 'flask-outline') },
  { keyword: 'accounting', visual: v('#B45309', '#F7EADB', 'calculator-outline') },
  { keyword: 'finance', visual: v('#B8862B', '#FBF1DD', 'cash-outline') },
  { keyword: 'business', visual: v('#0F766E', '#E1F2F0', 'briefcase-outline') },
  { keyword: 'economics', visual: v('#0369A1', '#E2F0FA', 'trending-up-outline') },
  { keyword: 'geography', visual: v('#15803D', '#E3F3E7', 'earth-outline') },
  { keyword: 'history', visual: v('#92400E', '#F3E7DB', 'time-outline') },
  { keyword: 'civics', visual: v('#4338CA', '#E7E6FA', 'people-outline') },
  { keyword: 'bangladesh', visual: v('#166534', '#E2F3E6', 'flag-outline') },
];

const FALLBACK_PALETTE: SubjectVisual[] = [
  v('#2563EB', '#E8EFFD', 'book-outline'),
  v('#7C3AED', '#EFE7FC', 'book-outline'),
  v('#DC2626', '#FBE7E7', 'book-outline'),
  v('#16A34A', '#E5F6EA', 'book-outline'),
  v('#EA580C', '#FDECDF', 'book-outline'),
];

// Looks up the visual identity for a subject by name. First tries a case-insensitive
// keyword match against VISUALS_BY_KEYWORD; if nothing matches (an unrecognized/new
// subject), deterministically hashes the name to pick one of FALLBACK_PALETTE so the
// same subject always gets the same fallback color instead of one chosen at random.
export function getSubjectVisual(subjectName: string): SubjectVisual {
  const lower = subjectName.toLowerCase();
  const match = VISUALS_BY_KEYWORD.find((v) => lower.includes(v.keyword));
  if (match) return match.visual;

  let hash = 0;
  for (let i = 0; i < subjectName.length; i++) hash = (hash * 31 + subjectName.charCodeAt(i)) >>> 0;
  return FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length];
}
