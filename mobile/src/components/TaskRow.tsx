import { StyleSheet, Text, View } from "react-native";
import { Check, Link2, SkipForward } from "lucide-react-native";
import type { Task } from "~/lib/task-grouping";
import { formatDueDate } from "~/lib/task-grouping";
import { ICON_STROKE, color, font, icon, numeric, radius, space, text } from "~/theme/tokens";

const PRIORITY_COLOR: Record<Task["priority"], string> = {
  high: color.tierRed,
  medium: color.brand,
  low: color.zinc[600],
};

/**
 * Read-only task row, mirroring src/components/TaskItem.tsx's display layout:
 * a 3px priority strip, status box, title, priority label, goal-link icon and
 * the due date in tabular numerals.
 *
 * Mutations (complete / skip / reschedule / delete) land in Milestone 2. The
 * status box is deliberately not a Pressable yet — a checkbox that silently
 * does nothing is worse than one that isn't there.
 */
export function TaskRow({ task }: { task: Task }) {
  const done = task.status === "completed";
  const skipped = task.status === "skipped";

  return (
    <View style={styles.row}>
      <View
        style={[styles.strip, { backgroundColor: PRIORITY_COLOR[task.priority] }]}
      />

      <View style={styles.statusBox}>
        {done ? (
          <Check size={icon.xs} color={color.success} strokeWidth={2} />
        ) : skipped ? (
          <SkipForward size={icon.xs} color={color.fg4} strokeWidth={ICON_STROKE} />
        ) : null}
      </View>

      <View style={styles.main}>
        <Text
          numberOfLines={2}
          style={[styles.title, (done || skipped) && styles.titleMuted]}
        >
          {task.title}
        </Text>
        {task.reflection ? (
          <Text numberOfLines={1} style={styles.reflection}>
            {task.reflection}
          </Text>
        ) : null}
      </View>

      <View style={styles.meta}>
        {task.goalId ? (
          <Link2 size={icon.xs} color={color.fg4} strokeWidth={ICON_STROKE} />
        ) : null}
        {task.dueDate ? (
          <Text style={styles.due}>{formatDueDate(new Date(task.dueDate))}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.card,
    paddingRight: space[3],
    overflow: "hidden",
    // No shadow: base cards have none.
  },
  strip: { width: 3, alignSelf: "stretch" },
  statusBox: {
    width: 20,
    height: 20,
    marginHorizontal: space[3],
    borderWidth: 1,
    borderColor: color.borderStrong,
    borderRadius: radius.input,
    alignItems: "center",
    justifyContent: "center",
  },
  main: { flex: 1, gap: 2, paddingVertical: space[2] },
  title: { fontSize: text.base, fontFamily: font.regular, color: color.fg2 },
  titleMuted: { color: color.fg4, textDecorationLine: "line-through" },
  reflection: { fontSize: text.xs, fontFamily: font.regular, color: color.fg4, fontStyle: "italic" },
  meta: { flexDirection: "row", alignItems: "center", gap: space[2] },
  due: { fontSize: text.xs, color: color.fg4, ...numeric },
});
