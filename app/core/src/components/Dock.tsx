import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { LABEL_TEXT, radii, useColors, useScheme } from '../theme';
import { Icon, type IconName } from './Icon';
import { ThemedText } from './ThemedText';

const DURATION_MS = 220;
const EASING = Easing.out(Easing.cubic);
/** Items resize with the same timing as the indicator, so the pill and the icons move together. */
const RESIZE = LinearTransition.duration(DURATION_MS).easing(EASING);
const LABEL_IN = FadeIn.duration(140).delay(80);
const ITEM_HEIGHT = 44;
const PADDING = 6;

type Props = BottomTabBarProps & {
  /** Icon per route name. */
  icons: Record<string, IconName>;
};

type ItemLayout = { x: number; width: number };

/**
 * Floating bottom dock. The active page is a lime pill with icon and label, the others show only
 * their icon. One lime indicator sits behind the items and slides to the measured position and
 * width of the active item.
 */
export function Dock({ state, descriptors, emitter, navigateToTab, insets, icons }: Props) {
  const c = useColors();
  const dark = useScheme() === 'dark';
  const [layouts, setLayouts] = useState<Record<string, ItemLayout>>({});

  const target = layouts[state.routes[state.index].key];
  const targetX = target?.x ?? 0;
  const targetWidth = target?.width ?? 0;
  const x = useSharedValue(0);
  const width = useSharedValue(0);

  useEffect(() => {
    if (targetWidth === 0) return;
    // The first measurement places the indicator without animating it.
    const animate = width.get() > 0;
    x.set(animate ? withTiming(targetX, { duration: DURATION_MS, easing: EASING }) : targetX);
    width.set(animate ? withTiming(targetWidth, { duration: DURATION_MS, easing: EASING }) : targetWidth);
  }, [targetX, targetWidth, x, width]);

  const indicatorStyle = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ translateX: x.get() }],
  }));

  return (
    <View
      style={{
        backgroundColor: c.background,
        paddingTop: 8,
        paddingBottom: insets.bottom + 12,
        alignItems: 'center',
      }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          padding: PADDING,
          borderRadius: radii.pill,
          backgroundColor: c.surface,
          borderWidth: 1,
          borderColor: dark ? c.hairline : c.surface,
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: PADDING,
              left: 0,
              height: ITEM_HEIGHT,
              borderRadius: radii.pill,
              backgroundColor: c.accent,
              opacity: targetWidth === 0 ? 0 : 1,
            },
            indicatorStyle,
          ]}
        />
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const title = descriptors[route.key]?.options.title ?? route.name;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Animated.View
              key={route.key}
              layout={RESIZE}
              onLayout={(e) => {
                const { x: itemX, width: itemWidth } = e.nativeEvent.layout;
                setLayouts((prev) => ({ ...prev, [route.key]: { x: itemX, width: itemWidth } }));
              }}
            >
              <Pressable
                accessibilityRole="tab"
                accessibilityLabel={title}
                accessibilityState={{ selected: focused }}
                onPress={onPress}
                onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
                hitSlop={4}
                style={{
                  height: ITEM_HEIGHT,
                  minWidth: ITEM_HEIGHT,
                  paddingHorizontal: focused ? 18 : 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Icon name={icons[route.name] ?? 'record'} color={focused ? c.onAccent : c.text2} size={20} />
                {focused && (
                  <Animated.View entering={LABEL_IN}>
                    <ThemedText
                      weight="medium"
                      numberOfLines={1}
                      style={[LABEL_TEXT, { fontSize: 11, color: c.onAccent }]}
                    >
                      {title}
                    </ThemedText>
                  </Animated.View>
                )}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}
