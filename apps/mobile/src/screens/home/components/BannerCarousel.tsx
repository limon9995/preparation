// Renders the "Banner" section at the top of HomeScreen — a horizontally
// swipeable carousel of promo/announcement cards, each tinted with a
// different brand gradient and the mascot. The active slide scales up
// slightly (and neighbors scale/fade down) as the user swipes, driven by
// Reanimated off the scroll position, so paging feels tactile rather than
// a flat, static swap.
import type { BannerDto } from '@prepstation/shared-types';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { PandaMascot } from '../../../components/PandaMascot';
import { colors, gradients, radius, spacing, typography } from '../../../theme/tokens';

// Cycled by slide index so banners feel designed, not like a stock photo carousel.
const SLIDE_GRADIENTS: (readonly [string, string])[] = [gradients.aurora, gradients.sunrise, gradients.ocean];

// One banner slide: renders its gradient/content and reads its own scale/opacity off the
// shared `scrollX` value based on how far it is from the currently-centered slide.
function BannerSlide({
  banner,
  index,
  slideWidth,
  scrollX,
  onPress,
}: {
  banner: BannerDto;
  index: number;
  slideWidth: number;
  scrollX: SharedValue<number>;
  onPress: () => void;
}) {
  const step = slideWidth + spacing.sm;
  const inputRange = [(index - 1) * step, index * step, (index + 1) * step];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(scrollX.value, inputRange, [0.92, 1, 0.92], Extrapolation.CLAMP) }],
    opacity: interpolate(scrollX.value, inputRange, [0.7, 1, 0.7], Extrapolation.CLAMP),
  }));

  return (
    <TouchableOpacity
      activeOpacity={banner.linkType === 'NONE' ? 1 : 0.85}
      disabled={banner.linkType === 'NONE'}
      onPress={onPress}
    >
      <Animated.View style={animatedStyle}>
        <LinearGradient
          colors={SLIDE_GRADIENTS[index % SLIDE_GRADIENTS.length]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.slide, { width: slideWidth }]}
        >
          <View style={styles.textCol}>
            {banner.title && <Text style={styles.title}>{banner.title}</Text>}
            {banner.subtitle && (
              <Text style={styles.subtitle} numberOfLines={2}>
                {banner.subtitle}
              </Text>
            )}
          </View>
          <View style={styles.mascotWrap}>
            <PandaMascot pose="welcome" size={64} />
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

// Horizontal, paged (one-at-a-time) carousel of banner cards. Slide width is
// derived from screen width (minus the screen's horizontal padding) so each
// card snaps edge-to-edge with the rest of the Home content; renders nothing
// when there are no banners rather than showing an empty section. Each slide
// is tappable when the admin gave it a link (linkType/linkTarget, set in the
// admin panel's banner editor) — `onPress` is left to the caller to route
// based on linkType (subject / category / external URL); a NONE-linked or
// unlinked banner just doesn't respond to taps.
export function BannerCarousel({ banners, onPress }: { banners: BannerDto[]; onPress?: (banner: BannerDto) => void }) {
  const { width: screenWidth } = useWindowDimensions();
  const slideWidth = screenWidth - spacing.lg * 2;
  const scrollX = useSharedValue(0);

  // Tracks horizontal scroll offset on the UI thread so each slide's scale/opacity
  // interpolation (above) doesn't have to bounce through the JS thread per frame.
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  if (banners.length === 0) return null;

  return (
    <Animated.ScrollView
      horizontal
      // pagingEnabled + snapToInterval (slide width plus the inter-slide gap)
      // makes swipes land on exactly one banner at a time; decelerationRate
      // "fast" gives it a snappy, native-feeling paging motion.
      pagingEnabled
      snapToInterval={slideWidth + spacing.sm}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.track}
      onScroll={scrollHandler}
      scrollEventThrottle={16}
    >
      {banners.map((banner, i) => (
        <BannerSlide
          key={banner.id}
          banner={banner}
          index={i}
          slideWidth={slideWidth}
          scrollX={scrollX}
          onPress={() => onPress?.(banner)}
        />
      ))}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  track: { gap: spacing.sm },
  slide: {
    height: 140,
    borderRadius: radius.lg,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  textCol: { flex: 1, gap: 4 },
  title: { ...typography.h2, color: colors.textOnBrand },
  subtitle: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  mascotWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
