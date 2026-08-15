// PrepStation's illustrated panda mascot — the "hero art" variant used for big,
// contextual moments (result ready, streak, exam start, etc.), as opposed to
// PandaMascot.tsx which is the lightweight SVG glyph used for small/generic spots
// (empty states, splash). Each scene below is a pre-rendered WebP illustration with
// its own baked-in Bengali/English caption bubble, the same way Duolingo's Duo shows
// a different full illustration per app moment rather than one generic icon everywhere.
import { Image, StyleSheet, View } from 'react-native';

// Every mascot illustration currently shipped, keyed by the app moment it belongs to.
export type MascotScene =
  | 'hello' // first touch — onboarding welcome / "I'm your PrepStation Buddy"
  | 'goodMorning' // re-engagement — home screen, morning hours
  | 'chooseSubject' // home/library empty state — "what do you want to study today?"
  | 'startStudy' // nudge to begin a session — home CTA / empty state
  | 'examReady' // pre-exam moment — start of an attempt
  | 'correct' // in-exam positive feedback — correct answer
  | 'resultReady' // post-exam — result sheet ready
  | 'certificate' // milestone — certificate/achievement unlocked
  | 'progress' // reflective — performance/progress breakdown
  | 'streak' // reflective — study streak celebration
  | 'leaderboard' // reflective — rank/leaderboard climb
  | 'dayDone'; // end of session — "today's study is done, go rest"

// Source image + its native aspect ratio (height / width), so callers only need to
// pick a `width` and the height follows without a layout flash (no Image.getSize call).
const SCENES: Record<MascotScene, { source: ReturnType<typeof require>; ratio: number }> = {
  hello: { source: require('../../assets/mascot/mascot-hello.webp'), ratio: 727 / 700 },
  goodMorning: { source: require('../../assets/mascot/mascot-good-morning.webp'), ratio: 833 / 700 },
  chooseSubject: { source: require('../../assets/mascot/mascot-choose-subject.webp'), ratio: 727 / 700 },
  startStudy: { source: require('../../assets/mascot/mascot-start-study.webp'), ratio: 467 / 700 },
  examReady: { source: require('../../assets/mascot/mascot-exam-ready.webp'), ratio: 735 / 700 },
  correct: { source: require('../../assets/mascot/mascot-correct.webp'), ratio: 727 / 700 },
  resultReady: { source: require('../../assets/mascot/mascot-result-ready.webp'), ratio: 640 / 700 },
  certificate: { source: require('../../assets/mascot/mascot-certificate.webp'), ratio: 772 / 700 },
  progress: { source: require('../../assets/mascot/mascot-progress.webp'), ratio: 640 / 700 },
  streak: { source: require('../../assets/mascot/mascot-streak.webp'), ratio: 747 / 700 },
  leaderboard: { source: require('../../assets/mascot/mascot-leaderboard.webp'), ratio: 766 / 700 },
  dayDone: { source: require('../../assets/mascot/mascot-day-done.webp'), ratio: 700 / 700 },
};

interface MascotArtProps {
  scene: MascotScene;
  width?: number;
}

// Renders one of the illustrated mascot scenes at a given width, scaling its height
// to match the source image's aspect ratio so it never looks stretched or squashed.
export function MascotArt({ scene, width = 220 }: MascotArtProps) {
  const { source, ratio } = SCENES[scene];
  return (
    <View style={styles.wrap}>
      <Image source={source} style={{ width, height: width * ratio }} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
});
