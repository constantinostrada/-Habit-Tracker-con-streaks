/**
 * DOMAIN LAYER — Entity
 *
 * Habit is the core aggregate root of this application.
 * It owns its invariants and exposes behaviour-rich methods
 * instead of raw property setters.
 *
 * Imports: domain only (HabitId, Streak, DomainException).
 */

import type { HabitId } from '@/domain/value-objects/HabitId';
import type { Streak } from '@/domain/value-objects/Streak';
import { DomainException } from '@/domain/exceptions/DomainException';

export type Frequency = 'daily' | 'weekly';

export interface HabitProps {
  id: HabitId;
  name: string;
  description: string;
  frequency: Frequency;
  streak: Streak;
  completedDates: Date[];
  createdAt: Date;
  updatedAt: Date;
}

export class Habit {
  private readonly _id: HabitId;
  private _name: string;
  private _description: string;
  private _frequency: Frequency;
  private _streak: Streak;
  private _completedDates: Date[];
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: HabitProps) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._frequency = props.frequency;
    this._streak = props.streak;
    this._completedDates = [...props.completedDates];
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ─── Factory ─────────────────────────────────────────────────────────────

  static create(props: HabitProps): Habit {
    Habit.validateName(props.name);
    return new Habit(props);
  }

  // ─── Getters ──────────────────────────────────────────────────────────────

  get id(): HabitId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get frequency(): Frequency {
    return this._frequency;
  }

  get streak(): Streak {
    return this._streak;
  }

  get completedDates(): ReadonlyArray<Date> {
    return [...this._completedDates];
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // ─── Behaviour ────────────────────────────────────────────────────────────

  /**
   * Rename the habit, enforcing name invariants.
   */
  rename(newName: string): void {
    Habit.validateName(newName);
    this._name = newName;
    this._updatedAt = new Date();
  }

  /**
   * Update the habit's description.
   */
  updateDescription(description: string): void {
    this._description = description;
    this._updatedAt = new Date();
  }

  /**
   * Mark this habit as completed on the given date.
   * Throws if the habit was already completed on that date.
   */
  markCompleted(date: Date): void {
    if (this.isCompletedOn(date)) {
      throw new DomainException(
        `Habit "${this._name}" is already marked as completed on ${date.toDateString()}.`,
      );
    }
    this._completedDates.push(new Date(date));
    this._updatedAt = new Date();
  }

  /**
   * Update the calculated streak value object.
   * This is called by the StreakCalculatorService after recomputing.
   */
  applyStreak(streak: Streak): void {
    this._streak = streak;
    this._updatedAt = new Date();
  }

  /**
   * Returns true if the habit was completed on the given calendar day.
   */
  isCompletedOn(date: Date): boolean {
    return this._completedDates.some((d) => isSameDay(d, date));
  }

  // ─── Invariant helpers ────────────────────────────────────────────────────

  private static validateName(name: string): void {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      throw new DomainException('Habit name cannot be empty.');
    }
    if (trimmed.length > 120) {
      throw new DomainException('Habit name cannot exceed 120 characters.');
    }
  }
}

// ─── Pure helpers (domain-scoped) ─────────────────────────────────────────────

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
