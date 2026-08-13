import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { DUR, EASE } from "~/theme/motion";
import { color, font, radius, space, text } from "~/theme/tokens";

/** Three 56px rows, matching the web's `h-14` pulse placeholders. */
export function TaskSkeleton() {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    // withTiming, never withSpring — the design system forbids bounce.
    opacity.value = withRepeat(
      withTiming(0.8, { duration: DUR.slow, easing: EASE }),
      -1,
      true
    );
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={styles.stack}>
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={[styles.skeletonRow, style]} />
      ))}
    </View>
  );
}

/**
 * A failed fetch must never render as "no tasks" — that reads as data loss.
 * Copy is verbatim from src/components/TaskList.tsx; commit 51b14e7 fixed the
 * production bug where these two states were conflated.
 */
export function TasksErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <View accessibilityRole="alert" style={styles.errorCard}>
      <Text style={styles.errorTitle}>Couldn&apos;t load your tasks.</Text>
      <Text style={styles.errorBody}>
        Your tasks are safe — this is a loading problem, not lost data.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({ pressed }) => [styles.retry, pressed && styles.retryPressed]}
      >
        <Text style={styles.retryLabel}>Try again</Text>
      </Pressable>
    </View>
  );
}

export function TasksEmptyState() {
  return (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyText}>No tasks yet — add your first one below.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[2] },
  skeletonRow: {
    height: 56,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.card,
    backgroundColor: color.surface,
  },
  errorCard: {
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: radius.card,
    paddingHorizontal: space[4],
    paddingVertical: space[6],
    alignItems: "center",
    gap: space[1],
  },
  errorTitle: { fontSize: text.sm, fontFamily: font.regular, color: color.fg },
  errorBody: {
    fontSize: text.xs, fontFamily: font.regular,
    color: color.fg3,
    textAlign: "center",
  },
  retry: {
    marginTop: space[2],
    backgroundColor: color.fg,
    borderRadius: radius.pill,
    paddingHorizontal: space[4],
    paddingVertical: 6,
  },
  retryPressed: { opacity: 0.9 },
  retryLabel: { fontSize: text.xs, fontFamily: font.medium, color: color.zinc[900] },
  emptyCard: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    borderRadius: radius.card,
    paddingVertical: space[8],
    alignItems: "center",
  },
  emptyText: { fontSize: text.sm, fontFamily: font.regular, color: color.fg3 },
});
