/**
 * DOMAIN LAYER — Value Object
 *
 * HabitId wraps a raw string identifier and guarantees it is never empty.
 * Equality is by value, not by reference.
 *
 * Imports: domain exceptions only.
 */

import { DomainException } from '@/domain/exceptions/DomainException';

export class HabitId {
  private readonly _value: string;

  private constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new DomainException('HabitId must not be empty.');
    }
    this._value = value.trim();
  }

  static of(value: string): HabitId {
    return new HabitId(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: HabitId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
