import { useEffect, useState } from 'react';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Banner, type BannerTone } from './Banner';

const VISIBLE_MS = 3000;
const ENTER = FadeInDown.duration(200);
const EXIT = FadeOutUp.duration(200);

type Props = {
  /**
   * Identifies the message. A new id shows the toast again; null hides it. Keep the id stable
   * while only the text changes (for example the accuracy value), so the timer is not reset.
   */
  id: string | null;
  tone: BannerTone;
  text: string;
};

/** A banner over the top of the screen that slides in and slides away after a few seconds. */
export function Toast({ id, tone, text }: Props) {
  const insets = useSafeAreaInsets();
  const [shownId, setShownId] = useState(id);
  const [expired, setExpired] = useState(false);

  // Every change of id shows the toast again, also when an earlier id comes back.
  if (id !== shownId) {
    setShownId(id);
    setExpired(false);
  }

  useEffect(() => {
    if (id == null) return;
    const timer = setTimeout(() => setExpired(true), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id]);

  if (id == null || expired) return null;
  return (
    <Animated.View
      key={id}
      entering={ENTER}
      exiting={EXIT}
      pointerEvents="none"
      style={{ position: 'absolute', top: insets.top + 12, left: 20, right: 20, zIndex: 1 }}
    >
      <Banner tone={tone} text={text} />
    </Animated.View>
  );
}
