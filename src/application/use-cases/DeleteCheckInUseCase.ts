/**
 * APPLICATION LAYER — Use Case
 *
 * DeleteCheckInUseCase removes the CheckIn for a given habit + date.
 * Resolves silently when no matching CheckIn exists (idempotent delete).
 *
 * Business rules enforced here:
 *   - The Habit must exist and belong to the requesting user.
 *   - `date` must be a valid YYYY-MM-DD string, normalised to midnight UTC.
 *
 * Imports: domain (CheckIn, ICheckInRepository, IHabitRepository),
 *          application (DTOs, exceptions).
 */

import { CheckIn } from '@/domain/entities/CheckIn';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
import { HabitId } from '@/domain/value-objects/HabitId';

import type { DeleteCheckInInputDTO } from '@/application/dtos/CheckInDTO';
import {
  ForbiddenException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';

export class DeleteCheckInUseCase {
  constructor(
    private readonly checkInRepository: ICheckInRepository,
    private readonly habitRepository: IHabitRepository,
  ) {}

  async execute(dto: DeleteCheckInInputDTO): Promise<void> {
    // ── 1. Resolve the habit ────────────────────────────────────────────────
    const habit = await this.habitRepository.findById(HabitId.of(dto.habitId));
    if (!habit) {
      throw new NotFoundException('Habit', dto.habitId);
    }

    // ── 2. Ownership check ──────────────────────────────────────────────────
    const habitAsRecord = habit as unknown as Record<string, unknown>;
    if (
      typeof habitAsRecord['userId'] === 'string' &&
      habitAsRecord['userId'] !== dto.userId
    ) {
      throw new ForbiddenException('You do not own this habit.');
    }

    // ── 3. Normalise date ───────────────────────────────────────────────────
    const date = CheckIn.parseDateString(dto.date);

    // ── 4. Find and delete (idempotent) ────────────────────────────────────
    const existing = await this.checkInRepository.findByHabitAndDate(
      dto.habitId,
      date,
    );
    if (existing) {
      await this.checkInRepository.delete(existing.id);
    }
  }
}
