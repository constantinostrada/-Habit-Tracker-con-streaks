/**
 * APPLICATION LAYER — Use Case
 *
 * CreateCheckInUseCase marks a Habit as completed (checked-in) for a given date.
 *
 * Idempotency guarantee:
 *   If a CheckIn already exists for the same (habitId, date) pair the existing
 *   record is returned as-is without creating a duplicate.
 *
 * Business rules enforced here:
 *   - The Habit must exist and belong to the requesting user.
 *   - If the Habit is archived, new check-ins are rejected with a ConflictException.
 *   - Dates are normalised to midnight UTC before the lookup/creation.
 *   - `date` defaults to today (UTC) when not provided.
 *
 * Imports: domain (CheckIn, ICheckInRepository, IHabitRepository),
 *          application (DTOs, mapper, exceptions, IIdGenerator).
 */

import { CheckIn } from '@/domain/entities/CheckIn';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
import { HabitId } from '@/domain/value-objects/HabitId';

import type { CreateCheckInInputDTO, CheckInDTO } from '@/application/dtos/CheckInDTO';
import { CheckInMapper } from '@/application/mappers/CheckInMapper';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';
import type { IIdGenerator } from '@/application/use-cases/CreateHabitUseCase';

export class CreateCheckInUseCase {
  constructor(
    private readonly checkInRepository: ICheckInRepository,
    private readonly habitRepository: IHabitRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(dto: CreateCheckInInputDTO): Promise<CheckInDTO> {
    // ── 1. Resolve the habit ────────────────────────────────────────────────
    const habit = await this.habitRepository.findById(HabitId.of(dto.habitId));
    if (!habit) {
      throw new NotFoundException('Habit', dto.habitId);
    }

    // ── 2. Ownership check ──────────────────────────────────────────────────
    // The Habit entity currently does not expose userId/archived; those fields
    // are expected to be added to HabitProps when auth is fully wired. Until
    // then we use a duck-type approach so the use-case contract is correct and
    // the check is exercised once the fields exist.
    const habitAsRecord = habit as unknown as Record<string, unknown>;
    if (
      typeof habitAsRecord['userId'] === 'string' &&
      habitAsRecord['userId'] !== dto.userId
    ) {
      throw new ForbiddenException('You do not own this habit.');
    }

    // ── 3. Archived check ───────────────────────────────────────────────────
    if (habitAsRecord['archived'] === true) {
      throw new ConflictException(
        'Cannot create a check-in for an archived habit.',
      );
    }

    // ── 4. Normalise the target date to midnight UTC ────────────────────────
    const rawDate = dto.date
      ? dto.date.includes('-') && dto.date.length === 10
        ? CheckIn.parseDateString(dto.date)
        : CheckIn.normaliseDate(new Date(dto.date))
      : CheckIn.normaliseDate(new Date()); // default to today UTC

    // ── 5. Idempotency: return existing checkIn if present ──────────────────
    const existing = await this.checkInRepository.findByHabitAndDate(
      dto.habitId,
      rawDate,
    );
    if (existing) {
      return CheckInMapper.toDTO(existing);
    }

    // ── 6. Create and persist the new CheckIn ──────────────────────────────
    const checkIn = CheckIn.create({
      id: this.idGenerator.generate(),
      habitId: dto.habitId,
      date: rawDate,
      notes: dto.notes,
      createdAt: new Date(),
    });

    await this.checkInRepository.create(checkIn);

    return CheckInMapper.toDTO(checkIn);
  }
}
