// Pure, client-safe GitHub contribution calendar helpers and runtime validator.
// Build-time GitHub fetchers live in lib/github.ts
// so client bundles never include server-only code or env references.

export interface GitHubContributionDay {
  contributionCount: number;
  date: string;
  weekday: number;
}

export interface GitHubContributionWeek {
  firstDay: string;
  contributionDays: GitHubContributionDay[];
}

export interface GitHubContributionCalendar {
  totalContributions: number;
  weeks: GitHubContributionWeek[];
}

// Day entry from the public contributions API
// (https://github-contributions-api.jogruber.de), used for client-side
// refresh of the build-time calendar
export interface PublicContributionDay {
  date: string;
  count: number;
}

/**
 * Wire-compact calendar: first day + one count per consecutive day. Used as
 * the client component's initial prop so the SSR HTML/RSC payload carries
 * ~371 integers instead of ~371 objects.
 */
export interface CompactContributionCalendar {
  total: number;
  start: string;
  counts: number[];
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PUBLIC_CONTRIBUTION_DAYS = 400;
const MAX_DAILY_CONTRIBUTIONS = 100_000;
const MAX_TOTAL_CONTRIBUTIONS = 10_000_000;

function parseValidUtcWeekday(dateStr: string): number | null {
  if (!ISO_DATE_RE.test(dateStr)) return null;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.toISOString().slice(0, 10) !== dateStr) return null;
  return parsed.getUTCDay();
}

function isValidNonNegativeInt(value: unknown, max: number): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= max
  );
}

/**
 * Runtime-validates and bounds the JSON response from the third-party
 * github-contributions-api.jogruber.de endpoint before it enters React state.
 * Returns null on any malformed, spoofed, or oversized payload so the caller
 * keeps its build-time fallback.
 */
export function parsePublicContributionsResponse(
  payload: unknown
): GitHubContributionCalendar | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }

  const record = payload as Record<string, unknown>;
  const rawContributions = record["contributions"];
  if (
    !Array.isArray(rawContributions) ||
    rawContributions.length === 0 ||
    rawContributions.length > MAX_PUBLIC_CONTRIBUTION_DAYS
  ) {
    return null;
  }

  let validatedTotal: number | undefined;
  const rawTotal = record["total"];
  if (rawTotal !== undefined) {
    if (!rawTotal || typeof rawTotal !== "object" || Array.isArray(rawTotal)) {
      return null;
    }
    const lastYear = (rawTotal as Record<string, unknown>)["lastYear"];
    if (lastYear !== undefined) {
      if (!isValidNonNegativeInt(lastYear, MAX_TOTAL_CONTRIBUTIONS)) {
        return null;
      }
      validatedTotal = lastYear;
    }
  }

  const days: PublicContributionDay[] = [];
  for (const item of rawContributions) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return null;
    }
    const entry = item as Record<string, unknown>;
    const date = entry["date"];
    const count = entry["count"];
    if (
      typeof date !== "string" ||
      parseValidUtcWeekday(date) === null ||
      !isValidNonNegativeInt(count, MAX_DAILY_CONTRIBUTIONS)
    ) {
      return null;
    }
    days.push({ date, count });
  }

  return contributionsToCalendar(days, validatedTotal);
}

// Public read-only API for GitHub contribution data (same source as react-github-calendar).
const CONTRIBUTIONS_API = "https://github-contributions-api.jogruber.de/v4";

export async function fetchPublicCalendar(
  username: string,
  init?: Parameters<typeof fetch>[1]
): Promise<GitHubContributionCalendar | null> {
  const response = await fetch(
    `${CONTRIBUTIONS_API}/${encodeURIComponent(username)}?y=last`,
    init
  );
  return response.ok
    ? parsePublicContributionsResponse(await response.json())
    : null;
}

export function contributionsToCalendar(
  days: PublicContributionDay[],
  totalContributions?: number
): GitHubContributionCalendar {
  const weeks: GitHubContributionWeek[] = [];
  let computedTotal = 0;

  for (const day of days) {
    const weekday = parseValidUtcWeekday(day.date);
    if (weekday === null || !isValidNonNegativeInt(day.count, MAX_DAILY_CONTRIBUTIONS)) {
      continue;
    }

    const currentWeek = weeks[weeks.length - 1];
    const shouldStartNewWeek =
      !currentWeek ||
      weekday === 0 ||
      currentWeek.contributionDays.length >= 7 ||
      currentWeek.contributionDays.some((existing) => existing.weekday === weekday);

    if (shouldStartNewWeek) {
      weeks.push({ firstDay: day.date, contributionDays: [] });
    }

    weeks[weeks.length - 1]!.contributionDays.push({
      contributionCount: day.count,
      date: day.date,
      weekday,
    });
    computedTotal += day.count;
  }

  return {
    totalContributions:
      totalContributions !== undefined &&
      isValidNonNegativeInt(totalContributions, MAX_TOTAL_CONTRIBUTIONS)
        ? totalContributions
        : computedTotal,
    weeks,
  };
}

export function compactCalendar(
  calendar: GitHubContributionCalendar
): CompactContributionCalendar {
  const days = calendar.weeks.flatMap((week) => week.contributionDays);
  return {
    total: calendar.totalContributions,
    start: days[0]?.date ?? "",
    counts: days.map((day) => day.contributionCount),
  };
}

export function expandCalendar(
  compact: CompactContributionCalendar
): GitHubContributionCalendar | null {
  if (!compact.start || compact.counts.length === 0) {
    return null;
  }

  const start = new Date(`${compact.start}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) {
    return null;
  }

  const days: PublicContributionDay[] = compact.counts.map((count, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    return { date: date.toISOString().slice(0, 10), count };
  });

  return contributionsToCalendar(days, compact.total);
}
