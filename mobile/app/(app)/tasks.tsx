import { useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { trpc } from "~/lib/trpc";
import { useAuth } from "~/contexts/AuthContext";
import { TaskRow } from "~/components/TaskRow";
import {
  TaskSkeleton,
  TasksEmptyState,
  TasksErrorState,
} from "~/components/states";
import {
  formatDayHeader,
  getTodayTasks,
  getWeekDays,
  getWeekTasks,
  isSameDay,
  splitByStatus,
} from "~/lib/task-grouping";
import { color, font, radius, space, text } from "~/theme/tokens";

type ViewMode = "today" | "week";

export default function Tasks() {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>("today");

  const tasksQuery = trpc.task.getAll.useQuery();

  // One `now` per render so every bucket agrees on where the day boundary is.
  const now = useMemo(() => new Date(), []);
  const tasks = tasksQuery.data ?? [];

  const todayTasks = useMemo(() => getTodayTasks(tasks, now), [tasks, now]);
  const sections = useMemo(() => splitByStatus(todayTasks), [todayTasks]);
  const weekTasks = useMemo(() => getWeekTasks(tasks, now), [tasks, now]);
  const weekDays = useMemo(() => getWeekDays(tasks, now), [tasks, now]);

  const count = viewMode === "today" ? todayTasks.length : weekTasks.length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + space[3], paddingBottom: insets.bottom + space[8] },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={tasksQuery.isRefetching}
          onRefresh={() => tasksQuery.refetch()}
          tintColor={color.fg3}
        />
      }
    >
      <View style={styles.topBar}>
        <Text style={styles.wordmark}>GrindProof</Text>
        <Pressable accessibilityRole="button" onPress={signOut} hitSlop={12}>
          <Text style={styles.signOut}>Sign out</Text>
        </Pressable>
      </View>

      <View style={styles.header}>
        <Text style={styles.heading}>
          {viewMode === "today" ? `Today's Tasks (${count})` : `This Week (${count})`}
        </Text>
        <View style={styles.toggle}>
          {(["today", "week"] as const).map((mode) => (
            <Pressable
              key={mode}
              accessibilityRole="button"
              accessibilityState={{ selected: viewMode === mode }}
              onPress={() => setViewMode(mode)}
              style={[styles.toggleBtn, viewMode === mode && styles.toggleBtnActive]}
            >
              <Text
                style={[
                  styles.toggleLabel,
                  viewMode === mode && styles.toggleLabelActive,
                ]}
              >
                {mode === "today" ? "Today" : "Week"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {tasksQuery.isPending ? (
        <TaskSkeleton />
      ) : tasksQuery.isError ? (
        <TasksErrorState onRetry={() => tasksQuery.refetch()} />
      ) : viewMode === "today" ? (
        todayTasks.length === 0 ? (
          <TasksEmptyState />
        ) : (
          <View style={styles.stack}>
            {sections.pending.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
            {sections.skipped.length > 0 ? (
              <Text style={styles.sectionLabel}>
                Skipped ({sections.skipped.length})
              </Text>
            ) : null}
            {sections.skipped.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
            {sections.completed.length > 0 ? (
              <Text style={styles.sectionLabel}>
                Completed ({sections.completed.length})
              </Text>
            ) : null}
            {sections.completed.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
          </View>
        )
      ) : (
        <View style={styles.stack}>
          {weekDays.map((day) => (
            <View key={day.date.toISOString()} style={styles.daySection}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayLabel}>{formatDayHeader(day.date)}</Text>
                {isSameDay(day.date, now) ? <View style={styles.todayDot} /> : null}
              </View>
              {day.tasks.length === 0 ? (
                <Text style={styles.dayEmpty}>Nothing planned.</Text>
              ) : (
                day.tasks.map((t) => <TaskRow key={t.id} task={t} />)
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { paddingHorizontal: space[4], gap: space[3] },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wordmark: { fontSize: text.md, fontFamily: font.bold, color: color.fg },
  signOut: { fontSize: text.sm, fontFamily: font.regular, color: color.fg3 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: { fontSize: text.sm, fontFamily: font.semibold, color: color.fg },
  toggle: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.input,
    overflow: "hidden",
  },
  toggleBtn: { paddingHorizontal: space[3], paddingVertical: 6 },
  toggleBtnActive: { backgroundColor: color.fg },
  toggleLabel: { fontSize: text.xs, fontFamily: font.medium, color: color.fg3 },
  toggleLabelActive: { color: color.zinc[900] },
  stack: { gap: space[2] },
  sectionLabel: {
    marginTop: space[2],
    fontSize: text.xs,
    fontFamily: font.semibold,
    color: color.fg4,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  daySection: { gap: space[2], marginBottom: space[2] },
  dayHeader: { flexDirection: "row", alignItems: "center", gap: space[2] },
  dayLabel: { fontSize: text.xs, fontFamily: font.semibold, color: color.fg3 },
  todayDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: color.brand,
  },
  dayEmpty: { fontSize: text.xs, fontFamily: font.regular, color: color.fg4 },
});
