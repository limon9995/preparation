// Standard top-level wrapper for screen content: safe-area handling + background color
// + optional horizontal padding, so individual screens don't repeat this boilerplate.
import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme/tokens';

interface ScreenContainerProps {
  children: ReactNode;
  style?: ViewStyle;
  padded?: boolean;
}

// Wraps children in a SafeAreaView (respecting all edges) with the app background color;
// `padded` (default true) adds the standard horizontal screen padding, disable it for
// screens that want edge-to-edge content (e.g. full-width lists/images).
export function ScreenContainer({ children, style, padded = true }: ScreenContainerProps) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <View style={[styles.content, padded && styles.padded, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  padded: { paddingHorizontal: spacing.lg },
});
