/**
 * DOMAIN LAYER — Unit Tests: Habit entity
 */

import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';
import { DomainException } from '@/domain/exceptions/DomainException';

function makeHabit(overrides?: Partial<Parameters<typeof Habit.create>[0]>): Habit {
  const now = new Date('2024-01-01T12:00:00Z');
  return Habit.create({
    id: HabitId.of('habit-1'),
    name: 'Morning run',
    description: 'Run 5km before breakfast',
    frequency: 'daily',
    streak: Streak.zero(),
    completedDates: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  });
}

describe('Habit', () => {
  describe('create()', () => {
    it('creates a habit with valid props', () => {
      const habit = makeHabit();
      expect(habit.name).toBe('Morning run');
      expect(habit.frequency).toBe('daily');
      expect(habit.streak.current).toBe(0);
    });

    it('throws DomainException when name is empty', () => {
      expect(() => makeHabit({ name: '' })).toThrow(DomainException);
    });

    it('throws DomainException when name exceeds 120 characters', () => {
      expect(() => makeHabit({ name: 'a'.repeat(121) })).toThrow(DomainException);
    });
  });

  describe('rename()', () => {
    it('updates the habit name', () => {
      const habit = makeHabit();
      habit.rename('Evening walk');
      expect(habit.name).toBe('Evening walk');
    });

    it('throws DomainException for empty name', () => {
      const habit = makeHabit();
      expect(() => habit.rename('')).toThrow(DomainException);
    });
  });

  describe('markCompleted()', () => {
    it('adds a completion date', () => {
      const habit = makeHabit();
      const date = new Date('2024-06-01');
      habit.markCompleted(date);
      expect(habit.completedDates).toHaveLength(1);
    });

    it('throws DomainException on duplicate completion for the same day', () => {
      const habit = makeHabit();
      const date = new Date('2024-06-01T08:00:00');
      habit.markCompleted(date);
      // Same calendar day, different time
      expect(() => habit.markCompleted(new Date('2024-06-01T20:00:00'))).toThrow(DomainException);
    });

    it('allows completions on different days', () => {
      const habit = makeHabit();
      habit.markCompleted(new Date('2024-06-01'));
      habit.markCompleted(new Date('2024-06-02'));
      expect(habit.completedDates).toHaveLength(2);
    });
  });

  describe('isCompletedOn()', () => {
    it('returns true when completed on that day', () => {
      const habit = makeHabit();
      const date = new Date('2024-06-15');
      habit.markCompleted(date);
      expect(habit.isCompletedOn(new Date('2024-06-15T10:00:00'))).toBe(true);
    });

    it('returns false when not completed', () => {
      const habit = makeHabit();
      expect(habit.isCompletedOn(new Date('2024-06-15'))).toBe(false);
    });
  });
});
