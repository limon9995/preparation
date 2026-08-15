import { useVideoPlayer, VideoView } from 'expo-video';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { colors } from '../../theme/tokens';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';

// Full-screen player for a single study video class. Admin-entered videoUrl can be either
// a direct file (mp4/hls, played via expo-video) or a YouTube link (youtube.com/watch,
// youtu.be, or an embed URL) — YouTube URLs aren't a playable media stream on their own,
// so those are detected and routed to react-native-youtube-iframe's embedded player instead.

type Props = NativeStackScreenProps<LibraryStackParamList, 'VideoPlayer'>;

// Pulls the 11-character video id out of any of YouTube's URL shapes
// (watch?v=, youtu.be/, embed/, shorts/) — react-native-youtube-iframe needs just the id,
// not the full URL.
function extractYoutubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function VideoPlayerScreen({ route }: Props) {
  const { videoUrl } = route.params;
  const youtubeId = extractYoutubeId(videoUrl);

  if (youtubeId) {
    return <YoutubeVideoPlayer videoId={youtubeId} />;
  }
  return <DirectVideoPlayer videoUrl={videoUrl} />;
}

function YoutubeVideoPlayer({ videoId }: { videoId: string }) {
  const [ready, setReady] = useState(false);

  return (
    <View style={styles.wrap}>
      <StatusBar style="light" />
      {!ready && <ActivityIndicator color={colors.brandPrimary} style={StyleSheet.absoluteFill} />}
      <YoutubePlayer height={220} play videoId={videoId} onReady={() => setReady(true)} webViewStyle={!ready ? styles.hidden : undefined} />
    </View>
  );
}

function DirectVideoPlayer({ videoUrl }: { videoUrl: string }) {
  // Creates the expo-video player instance for this URL and starts playback
  // immediately once it's ready (the setup callback runs when the player is
  // initialized).
  const player = useVideoPlayer(videoUrl, (p) => {
    p.play();
  });

  return (
    <View style={styles.wrap}>
      <StatusBar style="light" />
      <VideoView style={styles.video} player={player} allowsPictureInPicture nativeControls />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#000', justifyContent: 'center' },
  video: { width: '100%', aspectRatio: 16 / 9 },
  hidden: { opacity: 0 },
});
