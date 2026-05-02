/**
 * APPLICATION LAYER — DTOs (CheckIn)
 *
 * Plain data transfer objects for the CheckIn flow.
 * These are the only types that cross the application/interfaces boundary.
 * They contain NO domain types — just primitives and plain objects.
 *
 * Imports: nothing (primitive types only).
 */

export interface CheckInDTO {
  id: string;
  habitId: string;
  /** ISO 8601 date string normalised to midnight UTC (e.g. "2024-07-10T00:00:00.000Z"). */
  date: string;
  notes?: string;
  createdAt: string; // ISO 8601
}

/**
 * Input for creating a CheckIn.
 *
 * - `date` is optional; when omitted the use case defaults to today in UTC.
 *   Accepts YYYY-MM-DD strings or full ISO 8601 timestamps.
 * - `notes` is optional free text.
 */
export interface CreateCheckInInputDTO {
  habitId: string;
  /** YYYY-MM-DD or ISO 8601. Defaults to today (UTC) when absent. */
  date?: string;
  notes?: string;
  /** The authenticated user's id — used to validate ownership. */
  userId: string;
}

export interface DeleteCheckInInputDTO {
  habitId: string;
  /** YYYY-MM-DD — the date of the CheckIn to remove. */
  date: string;
  /** The authenticated user's id — used to validate ownership. */
  userId: string;
}

export interface ListCheckInsInputDTO {
  habitId: string;
  /** YYYY-MM-DD inclusive lower bound. */
  fromDate: string;
  /** YYYY-MM-DD inclusive upper bound. */
  toDate: string;
  /** The authenticated user's id — used to validate ownership. */
  userId: string;
}
