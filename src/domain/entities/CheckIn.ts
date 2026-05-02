/**
 * DOMAIN LAYER — Entity
 *
 * CheckIn represents a single completion record for a Habit on a specific date.
 * The date is always normalised to midnight UTC (00:00:00.000Z) so there can be
 * at most one CheckIn per (habitId, date) pair regardless of the caller's timezone.
 *
 * Imports: domain only (DomainException).
 */

import { DomainException } from '@/domain/exceptions/DomainException';

export interface CheckInProps {
  id: string;
  habitId: string;
  /** Midnight UTC — always normalised by CheckIn.normaliseDate() before construction. */
  date: Date;
  notes?: string;
  createdAt: Date;
}

export class CheckIn {
  readonly id: string;
  readonly habitId: string;
  readonly date: Date;
  readonly notes?: string;
  readonly createdAt: Date;

  private constructor(props: CheckInProps) {
    this.id = props.id;
    this.habitId = props.habitId;
    this.date = props.date;
    this.notes = props.notes;
    this.createdAt = props.createdAt;
  }

  // ─── Factory ─────────────────────────────────────────────────────────────

  static create(props: CheckInProps): CheckIn {
    if (!props.id || props.id.trim().length === 0) {
      throw new DomainException('CheckIn id must not be empty.');
    }
    if (!props.habitId || props.habitId.trim().length === 0) {
      throw new DomainException('CheckIn habitId must not be empty.');
    }
    // Enforce midnight UTC normalisation.
    const normalised = CheckIn.normaliseDate(props.date);
    return new CheckIn({ ...props, date: normalised });
  }

  // ─── Static helpers ───────────────────────────────────────────────────────

  /**
   * Normalises any Date to midnight UTC (00:00:00.000Z) of the same calendar day.
   * This ensures that "2024-07-10T14:32:00-05:00" and "2024-07-10T02:00:00Z"
   * are both stored as "2024-07-10T00:00:00.000Z".
   */
  static normaliseDate(date: Date): Date {
    return new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
    );
  }

  /**
   * Parses a YYYY-MM-DD string into a midnight-UTC Date.
   * Throws DomainException if the string is not a valid date.
   */
  static parseDateString(value: string): Date {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) {
      throw new DomainException(
        `Invalid date format "${value}". Expected YYYY-MM-DD.`,
      );
    }
    const [, y, m, d] = match.map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    // Guard against invalid calendar days (e.g. 2024-02-30).
    if (
      date.getUTCFullYear() !== y ||
      date.getUTCMonth() !== m - 1 ||
      date.getUTCDate() !== d
    ) {
      throw new DomainException(`"${value}" is not a valid calendar date.`);
    }
    return date;
  }
}
