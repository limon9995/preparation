// Deterministic pastel gradient per institution — same hash-based approach as
// subjectVisuals.ts's fallback palette, but a softer palette (institution cards show a
// white logo badge on top, so a loud saturated background would compete with it).
const PASTEL_GRADIENTS: [string, string][] = [
  ['#FBBF24', '#D97706'], // gold
  ['#60A5FA', '#2563EB'], // blue
  ['#4ADE80', '#16A34A'], // green
  ['#22D3EE', '#0891B2'], // teal
  ['#C084FC', '#7C3AED'], // purple
  ['#FB923C', '#EA580C'], // orange
];

export function getInstitutionGradient(name: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PASTEL_GRADIENTS[hash % PASTEL_GRADIENTS.length];
}
