/**
 * The week boundaries and the null-dueDate exclusion are the two things most
 * likely to silently drift from src/components/TaskList.tsx, so they are
 * pinned here against a frozen clock.
 */
import { describe, expect, it } from "vitest";
import {
  formatDayHeader,
  formatDueDate,
  getTodayTasks,
  getWeekBounds,
  getWeekDays,
  getWeekTasks,
  isSameDay,
  splitByStatus,
  type Task,
} from "~/lib/task-grouping";

/** Minimal stand-in — only the fields the grouping functions read. */
function task(partial: Partial<Task> & { id: string }): Task {
  return {
    priority: "medium",
    status: "pending",
    dueDate: null,
    ...partial,
  } as Task;
}

/** Wednesday 2026-08-12, 10:00 local. */
const WEDNESDAY = new Date(2026, 7, 12, 10, 0, 0);
/** Sunday 2026-08-16, 10:00 local — the boundary day that trips (day+6)%7. */
const SUNDAY = new Date(2026, 7, 16, 10, 0, 0);

describe("getWeekBounds", () => {
  it("starts the week on Monday for a midweek date", () => {
    const { monday, sunday } = getWeekBounds(WEDNESDAY);
    expect(monday.getDay()).toBe(1);
    expect(monday.getDate()).toBe(10); // Mon 2026-08-10
    expect(monday.getHours()).toBe(0);
    // Exclusive end: the following Monday.
    expect(sunday.getDate()).toBe(17);
  });

  it("treats Sunday as the END of its week, not the start", () => {
    const { monday, sunday } = getWeekBounds(SUNDAY);
    expect(monday.getDate()).toBe(10); // still Mon 2026-08-10
    expect(sunday.getDate()).toBe(17);
  });

  it("spans exactly seven days", () => {
    const { monday, sunday } = getWeekBounds(WEDNESDAY);
    const days = (sunday.getTime() - monday.getTime()) / 86_400_000;
    expect(days).toBe(7);
  });
});

describe("getTodayTasks", () => {
  it("includes a task due at 23:59 local today", () => {
    const late = task({
      id: "late",
      dueDate: new Date(2026, 7, 12, 23, 59, 0),
    });
    expect(getTodayTasks([late], WEDNESDAY).map((t) => t.id)).toEqual(["late"]);
  });

  it("includes a task due at 00:00 local today", () => {
    const early = task({ id: "early", dueDate: new Date(2026, 7, 12, 0, 0, 0) });
    expect(getTodayTasks([early], WEDNESDAY).map((t) => t.id)).toEqual(["early"]);
  });

  it("excludes tomorrow and yesterday", () => {
    const items = [
      task({ id: "yesterday", dueDate: new Date(2026, 7, 11, 12, 0) }),
      task({ id: "tomorrow", dueDate: new Date(2026, 7, 13, 0, 0) }),
    ];
    expect(getTodayTasks(items, WEDNESDAY)).toEqual([]);
  });

  it("excludes tasks with no due date", () => {
    expect(getTodayTasks([task({ id: "undated" })], WEDNESDAY)).toEqual([]);
  });
});

describe("getWeekTasks / getWeekDays", () => {
  it("excludes undated tasks from the week too", () => {
    const items = [task({ id: "undated" })];
    expect(getWeekTasks(items, WEDNESDAY)).toEqual([]);
    expect(getWeekDays(items, WEDNESDAY).flatMap((d) => d.tasks)).toEqual([]);
  });

  it("places Sunday's task in the last bucket, not the first", () => {
    const sundayTask = task({
      id: "sun",
      dueDate: new Date(2026, 7, 16, 9, 0),
    });
    const days = getWeekDays([sundayTask], WEDNESDAY);
    expect(days).toHaveLength(7);
    expect(days[0].tasks).toEqual([]);
    expect(days[6].tasks.map((t) => t.id)).toEqual(["sun"]);
  });

  it("excludes the following Monday (end is exclusive)", () => {
    const nextMonday = task({
      id: "next",
      dueDate: new Date(2026, 7, 17, 0, 0),
    });
    expect(getWeekTasks([nextMonday], WEDNESDAY)).toEqual([]);
  });

  it("buckets every day of the week to its own day", () => {
    const items = Array.from({ length: 7 }, (_, i) =>
      task({ id: `d${i}`, dueDate: new Date(2026, 7, 10 + i, 12, 0) })
    );
    const days = getWeekDays(items, WEDNESDAY);
    expect(days.map((d) => d.tasks.map((t) => t.id))).toEqual([
      ["d0"], ["d1"], ["d2"], ["d3"], ["d4"], ["d5"], ["d6"],
    ]);
  });
});

describe("splitByStatus", () => {
  it("partitions into pending, skipped and completed", () => {
    const items = [
      task({ id: "p", status: "pending" }),
      task({ id: "s", status: "skipped" }),
      task({ id: "c", status: "completed" }),
    ];
    const out = splitByStatus(items);
    expect(out.pending.map((t) => t.id)).toEqual(["p"]);
    expect(out.skipped.map((t) => t.id)).toEqual(["s"]);
    expect(out.completed.map((t) => t.id)).toEqual(["c"]);
  });
});

describe("formatters", () => {
  it("renders a week-view day header as weekday, month and day", () => {
    expect(formatDayHeader(new Date(2026, 7, 12))).toBe("Wednesday, Aug 12");
  });

  it("renders a row due date as month and day only", () => {
    expect(formatDueDate(new Date(2026, 7, 12))).toBe("Aug 12");
  });
});

describe("isSameDay", () => {
  it("is false across a month boundary with the same day-of-month", () => {
    expect(isSameDay(new Date(2026, 7, 12), new Date(2026, 8, 12))).toBe(false);
  });

  it("is true regardless of time of day", () => {
    expect(
      isSameDay(new Date(2026, 7, 12, 0, 0), new Date(2026, 7, 12, 23, 59))
    ).toBe(true);
  });
});
