/**
 * DOMAIN LAYER — Custom Exception
 *
 * Thrown when a Habit aggregate cannot be found by its identity,
 * optionally scoped to a specific user.
 *
 * Extends DomainException so that upper layers can catch domain-level
 * errors uniformly, while still distinguishing "not found" from other
 * invariant violations when needed.
 *
 * Imports: domain exceptions only.
 */

import { DomainException } from '@/domain/exceptions/DomainException';

export class HabitNotFoundException extends DomainException {
  readonly habitId: string;
  readonly userId?: string;

  constructor(habitId: string, userId?: string) {
    const message = userId
      ? `Habit "${habitId}" was not found for user "${userId}".`
      : `Habit "${habitId}" was not found.`;

    super(message);
    this.name = 'HabitNotFoundException';
    this.habitId = habitId;
    this.userId = userId;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
