/**
 * DOMAIN LAYER — Value Object
 *
 * HabitFrequency encapsulates the combination of frequencyType and
 * frequencyTarget, enforcing the rules:
 *
 *  - "daily"         → frequencyTarget must be the number 1.
 *  - "weekly_count"  → frequencyTarget must be an integer in [1, 7].
 *  - "specific_days" → frequencyTarget must be an array of unique integers
 *                       from the set {0, 1, 2, 3, 4, 5, 6} (0 = Sunday).
 *
 * Being immutable, equality is by value.
 *
 * Imports: domain exceptions only.
 */

import { DomainException } from '@/domain/exceptions/DomainException';

export type FrequencyType = 'daily' | 'weekly_count' | 'specific_days';

// The raw target as stored/transmitted before wrapping in the value object.
export type FrequencyTargetRaw = number | number[];

export class HabitFrequency {
  private readonly _type: FrequencyType;
  private readonly _target: FrequencyTargetRaw;

  private constructor(type: FrequencyType, target: FrequencyTargetRaw) {
    this._type = type;
    this._target = target;
  }

  // ─── Factory ──────────────────────────────────────────────────────────────

  static of(type: FrequencyType, target: FrequencyTargetRaw): HabitFrequency {
    HabitFrequency.validate(type, target);
    return new HabitFrequency(type, HabitFrequency.normalise(type, target));
  }

  // ─── Getters ──────────────────────────────────────────────────────────────

  get type(): FrequencyType {
    return this._type;
  }

  /**
   * For "daily"        → 1 (number)
   * For "weekly_count" → integer 1-7 (number)
   * For "specific_days"→ sorted array of unique day indices 0-6 (number[])
   */
  get target(): FrequencyTargetRaw {
    return Array.isArray(this._target) ? [...this._target] : this._target;
  }

  // ─── Equality ─────────────────────────────────────────────────────────────

  equals(other: HabitFrequency): boolean {
    if (this._type !== other._type) return false;

    if (Array.isArray(this._target) && Array.isArray(other._target)) {
      return (
        this._target.length === other._target.length &&
        this._target.every((v, i) => v === (other._target as number[])[i])
      );
    }

    return this._target === other._target;
  }

  toString(): string {
    return `HabitFrequency(type=${this._type}, target=${JSON.stringify(this._target)})`;
  }

  // ─── Validation ───────────────────────────────────────────────────────────

  private static validate(type: FrequencyType, target: FrequencyTargetRaw): void {
    switch (type) {
      case 'daily': {
        if (typeof target !== 'number' || target !== 1) {
          throw new DomainException(
            'Frequency type "daily" requires a target of 1.',
          );
        }
        break;
      }

      case 'weekly_count': {
        if (
          typeof target !== 'number' ||
          !Number.isInteger(target) ||
          target < 1 ||
          target > 7
        ) {
          throw new DomainException(
            'Frequency type "weekly_count" requires an integer target between 1 and 7.',
          );
        }
        break;
      }

      case 'specific_days': {
        if (!Array.isArray(target) || target.length === 0) {
          throw new DomainException(
            'Frequency type "specific_days" requires a non-empty array of day indices.',
          );
        }
        const seen = new Set<number>();
        for (const day of target) {
          if (!Number.isInteger(day) || day < 0 || day > 6) {
            throw new DomainException(
              'Each day in "specific_days" must be an integer between 0 (Sunday) and 6 (Saturday).',
            );
          }
          if (seen.has(day)) {
            throw new DomainException(
              `Duplicate day index ${day} found in "specific_days".`,
            );
          }
          seen.add(day);
        }
        break;
      }

      default: {
        const _exhaustive: never = type;
        throw new DomainException(`Unknown frequency type: ${_exhaustive}`);
      }
    }
  }

  /**
   * Normalise the target so that:
   * - "specific_days" arrays are always sorted in ascending order.
   * - Other types are returned as-is.
   */
  private static normalise(type: FrequencyType, target: FrequencyTargetRaw): FrequencyTargetRaw {
    if (type === 'specific_days' && Array.isArray(target)) {
      return [...target].sort((a, b) => a - b);
    }
    return target;
  }
}
