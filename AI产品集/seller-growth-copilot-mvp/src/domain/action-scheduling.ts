export type ActionScheduleMode = "immediate_plan" | "later_plan";

const MINUTE = 60_000;

export function scheduleForMode(mode: ActionScheduleMode, now: Date): string {
  const delay = mode === "immediate_plan" ? 5 * MINUTE : 2 * 60 * MINUTE;
  return new Date(now.getTime() + delay).toISOString();
}

export function isFutureSchedule(value: string | null, now: Date): boolean {
  if (!value) return false;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) && timestamp > now.getTime();
}
