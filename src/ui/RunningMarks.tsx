import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useDrainStyle, usePulseStyle, useShimmerStyle } from './motion';
import { colors } from './theme';

/** A small green dot that slowly pulses: "this is running". */
export function PulseDot({ color = colors.green }: { color?: string }) {
  const style = usePulseStyle();
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

/** A timer's bar on the dark board: green is the time left, it empties from left to right. */
export function BoardBar({ share }: { share: number }) {
  const style = useDrainStyle(share);
  return (
    <View style={styles.boardTrack} pointerEvents="none">
      <Animated.View style={[styles.boardLeft, style]} />
    </View>
  );
}

/** Thin bar at the bottom of a row without a timer, with a light moving across: "still going". */
export function ShimmerBar() {
  const [width, setWidth] = useState(0);
  const style = useShimmerStyle(width);
  return (
    <View
      style={styles.track}
      pointerEvents="none"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View style={[styles.shimmer, { width: width * 0.4 }, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { width: 9, height: 9, borderRadius: 5 },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, overflow: 'hidden' },
  boardTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    backgroundColor: colors.boardTrack,
  },
  boardLeft: { alignSelf: 'flex-end', height: 6, backgroundColor: colors.boardGreen },
  shimmer: { height: 4, borderRadius: 2, backgroundColor: colors.amberLight },
});
