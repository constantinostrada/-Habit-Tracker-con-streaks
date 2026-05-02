/**
 * DOMAIN LAYER — Value Object
 *
 * Streak encapsulates the current streak count and the longest streak ever
 * recorded for a habit. Both values are non-negative integers.
 *
 * Being immutable, a new Streak instance is produced on every recalculation
 * rather than mutating an existing one.
 *
 * Imports: domain exceptions only.
 */

import { DomainException } from '@/domain/exceptions/DomainException';

export class Streak {
  private readonly _current: number;
  private readonly _longest: number;

  private constructor(current: number, longest: number) {
    if (!Number.isInteger(current) || current < 0) {
      throw new DomainException('Streak current must be a non-negative integer.');
    }
    if (!Number.isInteger(longest) || longest < 0) {
      throw new DomainException('Streak longest must be a non-negative integer.');
    }
    if (current > longest) {
      throw new DomainException('Current streak cannot exceed the longest streak.');
    }
    this._current = current;
    this._longest = longest;
  }

  static of(current: number, longest: number): Streak {
    return new Streak(current, longest);
  }

  static zero(): Streak {
    return new Streak(0, 0);
  }

  get current(): number {
    return this._current;
  }

  get longest(): number {
    return this._longest;
  }

  /**
   * Returns a new Streak where `current` is incremented by one.
   * Automatically bumps `longest` when a new record is set.
   */
  increment(): Streak {
    const next = this._current + 1;
    return new Streak(next, Math.max(next, this._longest));
  }

  /**
   * Returns a new Streak with `current` reset to zero (streak broken),
   * while preserving the historical `longest`.
   */
  reset(): Streak {
    return new Streak(0, this._longest);
  }

  equals(other: Streak): boolean {
    return this._current === other._current && this._longest === other._longest;
  }

  toString(): string {
    return `Streak(current=${this._current}, longest=${this._longest})`;
  }
}
