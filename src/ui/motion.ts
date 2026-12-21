import { useEffect } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const PULSE_MS = 800;
const SHIMMER_MS = 2200;
const DRAIN_STEP_MS = 1000;

/** Slow pulse (grow + fade) for a "running" dot. Still when the phone asks for less motion. */
export function usePulseStyle() {
  const reduced = useReducedMotion();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (!reduced) {
      pulse.value = withRepeat(
        withTiming(1, { duration: PULSE_MS, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );
    }
  }, [pulse, reduced]);
  return useAnimatedStyle(() => ({
    opacity: 1 - pulse.value * 0.65,
    transform: [{ scale: 1 + pulse.value * 0.6 }],
  }));
}

/** A light moving left to right across a bar `width` wide, again and again. Still with less motion. */
export function useShimmerStyle(width: number) {
  const reduced = useReducedMotion();
  const position = useSharedValue(0);
  useEffect(() => {
    if (!reduced) {
      position.value = withRepeat(
        withTiming(1, { duration: SHIMMER_MS, easing: Easing.inOut(Easing.ease) }),
        -1,
        false,
      );
    }
  }, [position, reduced]);
  return useAnimatedStyle(() => ({
    transform: [{ translateX: -width * 0.4 + position.value * width * 1.4 }],
  }));
}

/** Width of a draining bar as a share (0–1), sliding smoothly between the once-a-second updates. */
export function useDrainStyle(share: number) {
  const reduced = useReducedMotion();
  const value = useSharedValue(share);
  useEffect(() => {
    value.value = reduced
      ? share
      : withTiming(share, { duration: DRAIN_STEP_MS, easing: Easing.linear });
  }, [share, reduced, value]);
  return useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, value.value)) * 100}%` }));
}

const SLIDE_MS = 320;
const SLIDE_FROM = -120;

/** Slides something down into place from above the screen once, when it appears. Still with less motion. */
export function useSlideDownStyle() {
  const reduced = useReducedMotion();
  const offset = useSharedValue(reduced ? 0 : SLIDE_FROM);
  useEffect(() => {
    offset.value = withTiming(0, { duration: SLIDE_MS, easing: Easing.out(Easing.cubic) });
  }, [offset]);
  return useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
}
