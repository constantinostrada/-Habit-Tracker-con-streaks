/**
 * DOMAIN LAYER — Unit Tests: StreakCalculatorService
 */

import { StreakCalculatorService } from '@/domain/services/StreakCalculatorService';

const svc = new StreakCalculatorService();

/** Helper: return a Date `n` days before `reference`. */
function daysAgo(n: number, reference = new Date('2024-07-10')): Date {
  const d = new Date(reference);
  d.setDate(d.getDate() - n);
  return d;
}

const TODAY = new Date('2024-07-10');

describe('StreakCalculatorService', () => {
  it('returns zero streak for empty date list', () => {
    const streak = svc.calculate([], TODAY);
    expect(streak.current).toBe(0);
    expect(streak.longest).toBe(0);
  });

  it('returns streak of 1 for a single completion today', () => {
    const streak = svc.calculate([TODAY], TODAY);
    expect(streak.current).toBe(1);
    expect(streak.longest).toBe(1);
  });

  it('calculates a consecutive daily streak', () => {
    const dates = [daysAgo(4), daysAgo(3), daysAgo(2), daysAgo(1), TODAY];
    const streak = svc.calculate(dates, TODAY);
    expect(streak.current).toBe(5);
    expect(streak.longest).toBe(5);
  });

  it('breaks the current streak when there is a gap', () => {
    // Completed days: -5, -4, -3, then gap, -1, today
    const dates = [daysAgo(5), daysAgo(4), daysAgo(3), daysAgo(1), TODAY];
    const streak = svc.calculate(dates, TODAY);
    expect(streak.current).toBe(2);
    expect(streak.longest).toBe(3);
  });

  it('resets current streak to 0 when last completion was > 1 day ago', () => {
    const dates = [daysAgo(5), daysAgo(4), daysAgo(3)];
    const streak = svc.calculate(dates, TODAY);
    expect(streak.current).toBe(0);
    expect(streak.longest).toBe(3);
  });

  it('preserves longest when current streak is shorter', () => {
    // Old long streak of 7, then a break, then a new short streak today
    const oldRun = Array.from({ length: 7 }, (_, i) => daysAgo(20 + i));
    const newRun = [daysAgo(1), TODAY];
    const streak = svc.calculate([...oldRun, ...newRun], TODAY);
    expect(streak.current).toBe(2);
    expect(streak.longest).toBe(7);
  });

  it('deduplicates multiple completions on the same day', () => {
    const dates = [
      new Date('2024-07-10T08:00:00'),
      new Date('2024-07-10T14:00:00'),
      new Date('2024-07-10T22:00:00'),
    ];
    const streak = svc.calculate(dates, TODAY);
    expect(streak.current).toBe(1);
  });

  it('gives grace day — streak intact if last completion was yesterday', () => {
    const dates = [daysAgo(1)];
    const streak = svc.calculate(dates, TODAY);
    expect(streak.current).toBe(1);
  });
});
