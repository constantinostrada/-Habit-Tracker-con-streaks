/**
 * DOMAIN LAYER — Entity
 *
 * Habit is the core aggregate root of this application.
 * It owns its invariants and exposes behaviour-rich methods
 * instead of raw property setters.
 *
 * Fields per spec:
 *   id, userId, name, description, frequencyType, frequencyTarget,
 *   color, icon, reminderTime?, archivedAt?, createdAt, updatedAt
 *
 * Imports: domain only (HabitId, HabitFrequency, Streak, DomainException).
 */

import type { HabitId } from '@/domain/value-objects/HabitId';
import type { Streak } from '@/domain/value-objects/Streak';
import { HabitFrequency } from '@/domain/value-objects/HabitFrequency';
import type { FrequencyType, FrequencyTargetRaw } from '@/domain/value-objects/HabitFrequency';
import { DomainException } from '@/domain/exceptions/DomainException';

// Re-export for convenience of other domain/application modules.
export type { FrequencyType, FrequencyTargetRaw };

export interface HabitProps {
  id: HabitId;
  userId: string;
  name: string;
  description: string;
  frequency: HabitFrequency;
  color: string;
  icon: string;
  reminderTime?: string | undefined; // "HH:MM" 24-hour format, e.g. "07:30"
  archivedAt?: Date | undefined;
  streak: Streak;
  completedDates: Date[];
  createdAt: Date;
  updatedAt: Date;
}

export class Habit {
  private readonly _id: HabitId;
  private readonly _userId: string;
  private _name: string;
  private _description: string;
  private _frequency: HabitFrequency;
  private _color: string;
  private _icon: string;
  private _reminderTime: string | undefined;
  private _archivedAt: Date | undefined;
  private _streak: Streak;
  private _completedDates: Date[];
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: HabitProps) {
    this._id = props.id;
    this._userId = props.userId;
    this._name = props.name;
    this._description = props.description;
    this._frequency = props.frequency;
    this._color = props.color;
    this._icon = props.icon;
    this._reminderTime = props.reminderTime;
    this._archivedAt = props.archivedAt;
    this._streak = props.streak;
    this._completedDates = [...props.completedDates];
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ─── Factory ─────────────────────────────────────────────────────────────

  static create(props: HabitProps): Habit {
    Habit.validateName(props.name);
    Habit.validateUserId(props.userId);
    Habit.validateColor(props.color);
    Habit.validateIcon(props.icon);
    if (props.reminderTime !== undefined) {
      Habit.validateReminderTime(props.reminderTime);
    }
    return new Habit(props);
  }

  // ─── Getters ──────────────────────────────────────────────────────────────

  get id(): HabitId {
    return this._id;
  }

  get userId(): string {
    return this._userId;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get frequency(): HabitFrequency {
    return this._frequency;
  }

  get color(): string {
    return this._color;
  }

  get icon(): string {
    return this._icon;
  }

  get reminderTime(): string | undefined {
    return this._reminderTime;
  }

  get archivedAt(): Date | undefined {
    return this._archivedAt;
  }

  get isArchived(): boolean {
    return this._archivedAt !== undefined;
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
   * Change the frequency of this habit.
   * Validates the new frequency combination before applying.
   */
  updateFrequency(type: FrequencyType, target: FrequencyTargetRaw): void {
    // HabitFrequency.of() performs validation and throws DomainException on failure.
    this._frequency = HabitFrequency.of(type, target);
    this._updatedAt = new Date();
  }

  /**
   * Set the display color (hex code or named CSS color).
   */
  updateColor(color: string): void {
    Habit.validateColor(color);
    this._color = color;
    this._updatedAt = new Date();
  }

  /**
   * Set the icon identifier (e.g. emoji or icon-name string).
   */
  updateIcon(icon: string): void {
    Habit.validateIcon(icon);
    this._icon = icon;
    this._updatedAt = new Date();
  }

  /**
   * Set or clear the reminder time.
   * Pass undefined to remove the reminder.
   */
  updateReminderTime(reminderTime: string | undefined): void {
    if (reminderTime !== undefined) {
      Habit.validateReminderTime(reminderTime);
    }
    this._reminderTime = reminderTime;
    this._updatedAt = new Date();
  }

  /**
   * Archive the habit at the given timestamp.
   * Throws if already archived.
   */
  archive(at: Date): void {
    if (this._archivedAt !== undefined) {
      throw new DomainException(`Habit "${this._name}" is already archived.`);
    }
    this._archivedAt = at;
    this._updatedAt = new Date();
  }

  /**
   * Unarchive a previously archived habit.
   * Throws if not currently archived.
   */
  unarchive(): void {
    if (this._archivedAt === undefined) {
      throw new DomainException(`Habit "${this._name}" is not archived.`);
    }
    this._archivedAt = undefined;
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

  private static validateUserId(userId: string): void {
    if (!userId || userId.trim().length === 0) {
      throw new DomainException('Habit must belong to a valid user (userId cannot be empty).');
    }
  }

  private static validateColor(color: string): void {
    if (!color || color.trim().length === 0) {
      throw new DomainException('Habit color cannot be empty.');
    }
  }

  private static validateIcon(icon: string): void {
    if (!icon || icon.trim().length === 0) {
      throw new DomainException('Habit icon cannot be empty.');
    }
  }

  /**
   * Validates "HH:MM" 24-hour format, e.g. "07:30", "23:59".
   */
  private static validateReminderTime(reminderTime: string): void {
    const pattern = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!pattern.test(reminderTime)) {
      throw new DomainException(
        `Reminder time "${reminderTime}" is invalid. Expected format "HH:MM" (24-hour clock).`,
      );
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
