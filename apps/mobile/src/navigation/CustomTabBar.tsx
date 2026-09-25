// Custom bottom tab bar for MainTabs, replacing React Navigation's default tab bar.
// Renders a floating rounded "pill" bar with icon-only inactive tabs and an animated
// pill that expands into a gradient-filled pill (showing a label) behind the icon when a
// tab becomes active — a more distinctive look than the stock tab bar, at the cost of
// implementing focus animation and safe-area handling manually. Built on Reanimated
// (spring physics) rather than RN's Animated API for a snappier, more "alive" feel.
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, edge, gradients, radius, spacing, typography } from '../theme/tokens';

// Icon per tab route name; unmapped routes fall back to a plain circle in the render below.
const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  Library: 'library',
  Exam: 'document-text',
  Routine: 'calendar',
  Profile: 'person',
};

// A single tab's icon (+ label when focused), animating between the two states.
// `progress` drives the pill's width and its gradient fill's opacity in lockstep so the
// pill smoothly grows and fills in color as a tab becomes active, rather than the label
// just appearing/disappearing abruptly.
function TabButton({
  label,
  icon,
  focused,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  onPress: () => void;
}) {
  const progress = useSharedValue(focused ? 1 : 0);

  // Spring (rather than timing) toward the new focus state whenever it changes, for a
  // slightly bouncy, tactile expand/collapse instead of a linear ease.
  useEffect(() => {
    progress.value = withSpring(focused ? 1 : 0, { damping: 16, stiffness: 180 });
  }, [focused, progress]);

  const pillStyle = useAnimatedStyle(() => ({
    width: interpolate(progress.value, [0, 1], [40, 108], Extrapolation.CLAMP),
  }));
  const gradientStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    marginLeft: interpolate(progress.value, [0, 1], [0, 6], Extrapolation.CLAMP),
  }));
  const iconColor = focused ? colors.textOnBrand : colors.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabButton}
      hitSlop={8}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
    >
      <Animated.View style={[styles.pill, pillStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, gradientStyle]}>
          <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Ionicons name={icon} size={22} color={iconColor} style={styles.iconAboveFill} />
        <Animated.Text numberOfLines={1} style={[styles.label, labelStyle, { color: colors.textOnBrand }]}>
          {focused ? label : ''}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

// Custom `tabBar` renderer passed to Tab.Navigator in MainTabs.tsx. React Navigation
// hands us `state`/`descriptors`/`navigation` the same way it would the default bar;
// we just render our own layout (floating pill container) and button component instead.
export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = (options.title ?? route.name) as string;
          const focused = state.index === index;

          // Manually replicate default tab-bar press handling: emit the navigation
          // library's 'tabPress' event first so screens can intercept it (preventDefault),
          // and only navigate if nothing canceled it and we're not already on this tab.
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabButton
              key={route.key}
              label={label}
              icon={ICONS[route.name] ?? 'ellipse'}
              focused={focused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.background },
  // A solid bottom edge (rather than a blurred shadow) so the whole floating bar reads as
  // one chunky block sitting on the page, matching the app's 3D-press surfaces.
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    ...edge(colors.borderStrong, 5),
  },
  tabButton: { alignItems: 'center', justifyContent: 'center' },
  pill: {
    height: 44,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    overflow: 'hidden',
  },
  iconAboveFill: { zIndex: 1 },
  label: { ...typography.captionStrong, maxWidth: 88, zIndex: 1 },
});
