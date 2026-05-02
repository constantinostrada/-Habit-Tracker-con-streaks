/**
 * APPLICATION LAYER — Use Case
 *
 * ListCheckInsUseCase returns all CheckIns for a habit within an inclusive
 * date range. Used to hydrate the UI (e.g. calendar heat-map).
 *
 * Business rules enforced here:
 *   - The Habit must exist and belong to the requesting user.
 *   - Both `fromDate` and `toDate` must be valid YYYY-MM-DD strings.
 *   - fromDate must not be after toDate.
 *
 * Imports: domain (CheckIn, ICheckInRepository, IHabitRepository),
 *          application (DTOs, mapper, exceptions).
 */

import { CheckIn } from '@/domain/entities/CheckIn';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
import { HabitId } from '@/domain/value-objects/HabitId';
import { DomainException } from '@/domain/exceptions/DomainException';

import type { ListCheckInsInputDTO, CheckInDTO } from '@/application/dtos/CheckInDTO';
import { CheckInMapper } from '@/application/mappers/CheckInMapper';
import {
  ForbiddenException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';

export class ListCheckInsUseCase {
  constructor(
    private readonly checkInRepository: ICheckInRepository,
    private readonly habitRepository: IHabitRepository,
  ) {}

  async execute(dto: ListCheckInsInputDTO): Promise<CheckInDTO[]> {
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

    // ── 3. Parse and validate date range ───────────────────────────────────
    const fromDate = CheckIn.parseDateString(dto.fromDate);
    const toDate = CheckIn.parseDateString(dto.toDate);

    if (fromDate > toDate) {
      throw new DomainException(
        '`fromDate` must not be after `toDate`.',
      );
    }

    // ── 4. Fetch and return ─────────────────────────────────────────────────
    const checkIns = await this.checkInRepository.findByHabitInRange(
      dto.habitId,
      fromDate,
      toDate,
    );

    return CheckInMapper.toDTOList(checkIns);
  }
}
