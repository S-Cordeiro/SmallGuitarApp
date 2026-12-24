const PARIS_TIME_ZONE = "Europe/Paris";

const parisDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: PARIS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's date (YYYY-MM-DD) in the Europe/Paris time zone. */
export function todayInParis(now: Date = new Date()): string {
  return parisDateFormatter.format(now);
}

function isoDateToUtcMs(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) {
    throw new Error(`Invalid ISO date: ${isoDate}`);
  }
  return Date.UTC(year, month - 1, day);
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Whole days from `from` to `to` (both YYYY-MM-DD). Negative if `to` is before `from`. */
export function daysBetween(from: string, to: string): number {
  return Math.round((isoDateToUtcMs(to) - isoDateToUtcMs(from)) / MS_PER_DAY);
}

const longParisDateFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: PARIS_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** e.g. "samedi 19 décembre", in the Europe/Paris time zone. */
export function formatLongParisDate(now: Date = new Date()): string {
  return longParisDateFormatter.format(now);
}
