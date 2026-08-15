// PrepStation's brand mascot component, rendered as hand-drawn SVG shapes (see the
// doc comment on PandaMascot below for why).
import Svg, { Circle, Ellipse, Path, Rect, Line } from 'react-native-svg';
import { colors } from '../theme/tokens';

// Which face/pose the mascot draws — used to pick eyes/mouth/blush per context
// (e.g. 'empty' for empty states, 'celebration' for success moments).
export type MascotPose = 'welcome' | 'empty' | 'celebration';

interface PandaMascotProps {
  pose?: MascotPose;
  size?: number;
}

/**
 * PrepStation's brand mascot: a panda in a graduation cap.
 * Built as vector shapes (no image asset) so it stays crisp at any size and
 * is cheap to re-pose — the eyes/mouth/arms differ per `pose`.
 */
export function PandaMascot({ pose = 'welcome', size = 120 }: PandaMascotProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {/* Ears */}
      <Circle cx="30" cy="34" r="14" fill="#1A1A2E" />
      <Circle cx="90" cy="34" r="14" fill="#1A1A2E" />

      {/* Face */}
      <Circle cx="60" cy="62" r="40" fill="#FFFFFF" stroke="#E4E4EE" strokeWidth="1.5" />

      {/* Eye patches */}
      <Ellipse cx="42" cy="58" rx="12" ry="15" fill="#1A1A2E" />
      <Ellipse cx="78" cy="58" rx="12" ry="15" fill="#1A1A2E" />

      {/* Eyes */}
      {pose === 'celebration' ? (
        <>
          <Path d="M36 58 Q42 50 48 58" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
          <Path d="M72 58 Q78 50 84 58" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <Circle cx="42" cy="59" r="4.5" fill="#FFFFFF" />
          <Circle cx="78" cy="59" r="4.5" fill="#FFFFFF" />
        </>
      )}

      {/* Nose */}
      <Ellipse cx="60" cy="74" rx="5" ry="3.5" fill="#1A1A2E" />

      {/* Mouth */}
      {pose === 'empty' ? (
        <Path d="M50 84 Q60 82 70 84" stroke="#1A1A2E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ) : (
        <Path d="M48 83 Q60 94 72 83" stroke="#1A1A2E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      )}

      {/* Cheek blush — celebration only */}
      {pose === 'celebration' && (
        <>
          <Circle cx="30" cy="72" r="5" fill={colors.accentLight} opacity={0.9} />
          <Circle cx="90" cy="72" r="5" fill={colors.accentLight} opacity={0.9} />
        </>
      )}

      {/* Graduation cap */}
      <Rect x="32" y="18" width="56" height="8" rx="2" fill="#1A1A2E" transform="rotate(-4 60 22)" />
      <Path d="M60 10 L92 20 L60 30 L28 20 Z" fill="#1A1A2E" />
      <Circle cx="60" cy="20" r="3" fill={colors.accent} />
      <Line x1="88" y1="20" x2="88" y2="36" stroke={colors.accent} strokeWidth="2" />
      <Circle cx="88" cy="39" r="3.5" fill={colors.accent} />
    </Svg>
  );
}
