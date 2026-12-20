import { isWipeScheduleValue } from "@/lib/wipe-schedule-presets";
import { buildUpcomingWipesFromPattern } from "@/lib/wipe-pattern";

const MS_HOUR = 3_600_000;
const MS_DAY = 86_400_000;

export type NextWipeSource = {
  rustNextWipe?: string | null;
  rustLastWipe?: string | null;
  wipeSchedule?: string | null;
  now?: number;
};

function parseTime(value?: string | null): number {
  if (!value) return NaN;
  return Date.parse(value);
}

export function resolveServerNextWipeMs(source: NextWipeSource): number | null {
  const now = source.now ?? Date.now();
  const nextMs = parseTime(source.rustNextWipe);
  if (Number.isFinite(nextMs) && nextMs > now) {
    return nextMs;
  }

  const lastMs = parseTime(source.rustLastWipe);
  const preset = source.wipeSchedule?.trim() || "auto";
  const monthly = preset === "monthly_first_thursday";
  const adminPreset = isWipeScheduleValue(preset) && preset !== "auto";

  if (!Number.isFinite(lastMs) && !monthly) {
    if (Number.isFinite(nextMs) && adminPreset) {
      const rolled = rollForward(nextMs, intervalMsForPreset(preset), now);
      return rolled;
    }
    return null;
  }

  const wipeRows = Number.isFinite(lastMs) ? [{ started_at: source.rustLastWipe }] : [];
  const { dates } = buildUpcomingWipesFromPattern({
    wipeRows,
    battlemetricsLast: source.rustLastWipe ?? undefined,
    battlemetricsNext: source.rustNextWipe ?? undefined,
    schedulePreset: preset,
    count: 1,
    now,
  });
  const target = dates[0]?.getTime();
  return target != null && Number.isFinite(target) ? target : null;
}

function intervalMsForPreset(preset: string): number {
  switch (preset) {
    case "daily":
      return MS_DAY;
    case "every_2_days":
      return 2 * MS_DAY;
    case "every_3_days":
      return 3 * MS_DAY;
    case "twice_weekly":
      return Math.round((7 / 2) * MS_DAY);
    case "twice_monthly":
      return 14 * MS_DAY;
    case "weekly":
    default:
      return 7 * MS_DAY;
  }
}

function rollForward(anchorMs: number, intervalMs: number, now: number): number {
  let t = anchorMs;
  while (t < now - MS_HOUR) {
    t += intervalMs;
  }
  return t;
}

export function formatNextWipeCountdown(targetMs: number, now = Date.now()): string {
  const ms = targetMs - now;
  if (ms <= 0) return "Wiping now";

  const totalMinutes = Math.floor(ms / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `Next wipe in ${days}d ${hours}h`;
  if (hours > 0) return `Next wipe in ${hours}h ${minutes}m`;
  if (minutes > 0) return `Next wipe in ${minutes}m`;
  return "Next wipe in <1m";
}
