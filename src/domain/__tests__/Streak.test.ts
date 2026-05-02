/**
 * DOMAIN LAYER — Unit Tests: Streak value object
 */

import { Streak } from '@/domain/value-objects/Streak';
import { DomainException } from '@/domain/exceptions/DomainException';

describe('Streak', () => {
  describe('Streak.zero()', () => {
    it('creates a streak with current=0 and longest=0', () => {
      const streak = Streak.zero();
      expect(streak.current).toBe(0);
      expect(streak.longest).toBe(0);
    });
  });

  describe('Streak.of()', () => {
    it('creates a streak with given values', () => {
      const streak = Streak.of(3, 7);
      expect(streak.current).toBe(3);
      expect(streak.longest).toBe(7);
    });

    it('throws when current exceeds longest', () => {
      expect(() => Streak.of(5, 3)).toThrow(DomainException);
    });

    it('throws for negative current', () => {
      expect(() => Streak.of(-1, 0)).toThrow(DomainException);
    });

    it('throws for non-integer values', () => {
      expect(() => Streak.of(1.5, 2)).toThrow(DomainException);
    });
  });

  describe('increment()', () => {
    it('increments the current streak', () => {
      const streak = Streak.of(2, 5).increment();
      expect(streak.current).toBe(3);
      expect(streak.longest).toBe(5);
    });

    it('bumps longest when a new record is set', () => {
      const streak = Streak.of(5, 5).increment();
      expect(streak.current).toBe(6);
      expect(streak.longest).toBe(6);
    });
  });

  describe('reset()', () => {
    it('resets current to 0 while preserving longest', () => {
      const streak = Streak.of(4, 10).reset();
      expect(streak.current).toBe(0);
      expect(streak.longest).toBe(10);
    });
  });

  describe('equals()', () => {
    it('returns true for same values', () => {
      expect(Streak.of(3, 5).equals(Streak.of(3, 5))).toBe(true);
    });

    it('returns false for different values', () => {
      expect(Streak.of(3, 5).equals(Streak.of(3, 6))).toBe(false);
    });
  });
});
