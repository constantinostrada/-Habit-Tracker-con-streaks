/**
 * DOMAIN LAYER — Repository Interface
 *
 * IHabitRepository describes the persistence contract for Habit aggregates.
 * The domain owns this interface; infrastructure provides the concrete implementation.
 *
 * Rules:
 *  - Methods accept/return domain types only (Habit, HabitId).
 *  - No ORM types, SQL, or driver-specific types appear here.
 *  - Methods are async to allow any async implementation.
 *
 * Imports: domain types only.
 */

import type { Habit } from '@/domain/entities/Habit';
import type { HabitId } from '@/domain/value-objects/HabitId';

export interface IHabitRepository {
  /**
   * Find a Habit by its identity, scoped to the owning user.
   * Returns null when no match is found.
   *
   * Pass userId to enforce user-scoped access (recommended for all
   * user-facing use cases). Omit userId only for internal/system operations.
   */
  findById(id: HabitId, userId?: string): Promise<Habit | null>;

  /**
   * Return all Habits belonging to the given user.
   * When includeArchived is false (default), archived habits are omitted.
   */
  findAllByUser(userId: string, includeArchived?: boolean): Promise<Habit[]>;

  /** Persist a new Habit aggregate. */
  create(habit: Habit): Promise<void>;

  /** Persist changes to an existing Habit aggregate (full replace). */
  update(habit: Habit): Promise<void>;

  /**
   * Persist the archived state of a Habit aggregate.
   * The Habit entity must already have archive() called before passing it here.
   */
  archive(habit: Habit): Promise<void>;

  /**
   * Persist a new or existing Habit aggregate (upsert).
   * Used internally by streak-calculation flows that update a pre-fetched habit.
   */
  save(habit: Habit): Promise<void>;

  /** Return all Habits in the store regardless of user. Internal use only. */
  findAll(): Promise<Habit[]>;

  /** Remove a Habit from the store. Resolves silently if not found. */
  delete(id: HabitId): Promise<void>;
}
