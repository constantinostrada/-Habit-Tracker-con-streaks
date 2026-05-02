/**
 * DOMAIN LAYER — Domain Service
 *
 * StreakCalculatorService contains the streak computation logic that doesn't
 * naturally belong to a single Habit entity (because it depends only on the
 * sorted list of completion dates and the current wall-clock date).
 *
 * The service is stateless. It receives dependencies via constructor arguments
 * so it can be tested with controlled dates.
 *
 * Imports: domain types and value objects only.
 */

import { Streak } from '@/domain/value-objects/Streak';

export class StreakCalculatorService {
  /**
   * Recomputes the streak from a list of completion dates.
   *
   * Algorithm (for daily habits):
   *  1. Deduplicate dates to one entry per calendar day.
   *  2. Sort ascending.
   *  3. Walk forward counting consecutive days; reset whenever a gap is found.
   *  4. The current streak is valid only if the most-recent completion is
   *     today or yesterday (giving a grace day for end-of-day users).
   *
   * @param completedDates  Raw list of completion timestamps (may contain duplicates).
   * @param today           The current date (injected for testability).
   */
  calculate(completedDates: ReadonlyArray<Date>, today: Date = new Date()): Streak {
    const uniqueDays = deduplicateDays(completedDates);

    if (uniqueDays.length === 0) {
      return Streak.zero();
    }

    // ── Compute longest streak ──────────────────────────────────────────────
    let longestStreak = 1;
    let runLength = 1;

    for (let i = 1; i < uniqueDays.length; i++) {
      const diffDays = daysBetween(uniqueDays[i - 1], uniqueDays[i]);
      if (diffDays === 1) {
        runLength++;
        if (runLength > longestStreak) {
          longestStreak = runLength;
        }
      } else {
        runLength = 1;
      }
    }

    // ── Compute current streak (from tail) ─────────────────────────────────
    const todayDay = toDateOnly(today);
    const lastDay = uniqueDays[uniqueDays.length - 1];
    const gapFromToday = daysBetween(lastDay, todayDay);

    // If the last completion was more than 1 day ago, the streak is broken.
    if (gapFromToday > 1) {
      return Streak.of(0, longestStreak);
    }

    // Walk backward from the last entry to count the current run.
    let currentStreak = 1;
    for (let i = uniqueDays.length - 2; i >= 0; i--) {
      if (daysBetween(uniqueDays[i], uniqueDays[i + 1]) === 1) {
        currentStreak++;
      } else {
        break;
      }
    }

    return Streak.of(currentStreak, longestStreak);
  }
}

// ─── Pure helpers (domain-scoped) ─────────────────────────────────────────────

/** Strip the time component from a Date, returning midnight UTC. */
function toDateOnly(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

/** Return unique sorted calendar days from an array of Dates. */
function deduplicateDays(dates: ReadonlyArray<Date>): Date[] {
  const seen = new Set<string>();
  const unique: Date[] = [];

  for (const d of dates) {
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(toDateOnly(d));
    }
  }

  return unique.sort((a, b) => a.getTime() - b.getTime());
}

/** Return the number of whole calendar days between two date-only values. */
function daysBetween(earlier: Date, later: Date): number {
  const MS_PER_DAY = 86_400_000;
  return Math.round((later.getTime() - earlier.getTime()) / MS_PER_DAY);
}
