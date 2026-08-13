import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@server/server/trpc/routers/_app";

/** The exact row shape task.getAll returns — dueDate is a real Date. */
export type Task = inferRouterOutputs<AppRouter>["task"]["getAll"][number];

/**
 * Date bucketing for the task list, ported from src/components/TaskList.tsx
 * rather than re-derived — the week boundaries are fiddly and the web version
 * is correct.
 *
 * Two invariants worth stating because they are easy to break:
 *  - The week runs Monday..Sunday, with an EXCLUSIVE end.
 *  - A task with no dueDate appears in neither Today nor Week.
 */

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Monday 00:00 through the following Monday 00:00 (exclusive). */
export function getWeekBounds(now: Date): { monday: Date; sunday: Date } {
  const day = now.getDay(); // 0=Sun … 6=Sat
  const monday = startOfDay(addDays(now, -((day + 6) % 7)));
  return { monday, sunday: addDays(monday, 7) };
}

function dueWithin(task: Task, start: Date, end: Date): boolean {
  if (!task.dueDate) return false;
  const due = new Date(task.dueDate);
  return due >= start && due < end;
}

export function getTodayTasks(tasks: Task[], now: Date): Task[] {
  const today = startOfDay(now);
  return tasks.filter((t) => dueWithin(t, today, addDays(today, 1)));
}

export type TodaySections = {
  pending: Task[];
  skipped: Task[];
  completed: Task[];
};

export function splitByStatus(tasks: Task[]): TodaySections {
  return {
    pending: tasks.filter((t) => t.status === "pending"),
    skipped: tasks.filter((t) => t.status === "skipped"),
    completed: tasks.filter((t) => t.status === "completed"),
  };
}

export type WeekDay = { date: Date; tasks: Task[] };

export function getWeekDays(tasks: Task[], now: Date): WeekDay[] {
  const { monday } = getWeekBounds(now);

  return Array.from({ length: 7 }, (_, i) => {
    const dayStart = addDays(monday, i);
    return {
      date: dayStart,
      tasks: tasks.filter((t) => dueWithin(t, dayStart, addDays(dayStart, 1))),
    };
  });
}

export function getWeekTasks(tasks: Task[], now: Date): Task[] {
  const { monday, sunday } = getWeekBounds(now);
  return tasks.filter((t) => dueWithin(t, monday, sunday));
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatDayHeader(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export function formatDueDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
