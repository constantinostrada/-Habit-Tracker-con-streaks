/**
 * DOMAIN LAYER — Repository Interface
 *
 * ICheckInRepository describes the persistence contract for CheckIn records.
 * The domain owns this interface; infrastructure provides the concrete implementation.
 *
 * Rules:
 *  - Methods accept/return domain types only (CheckIn).
 *  - No ORM types, SQL, or driver-specific types appear here.
 *  - Methods are async to allow any async implementation.
 *
 * Imports: domain types only.
 */

import type { CheckIn } from '@/domain/entities/CheckIn';

export interface ICheckInRepository {
  /**
   * Find an existing CheckIn for a specific habit on a specific (normalised) date.
   * Returns null when no record exists.
   */
  findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null>;

  /**
   * Return all CheckIns for a habit within an inclusive date range.
   * Both fromDate and toDate must be midnight-UTC normalised.
   */
  findByHabitInRange(habitId: string, fromDate: Date, toDate: Date): Promise<CheckIn[]>;

  /** Persist a new CheckIn. */
  create(checkIn: CheckIn): Promise<void>;

  /** Remove a CheckIn by its id. Resolves silently if not found. */
  delete(id: string): Promise<void>;
}
