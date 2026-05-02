/**
 * APPLICATION LAYER — Use Case
 *
 * ArchiveHabitUseCase marks a Habit as archived at the current timestamp.
 * An archived habit is hidden from normal listing queries but remains in the store.
 *
 * Throws HabitNotFoundException when the habit does not exist for the requesting user.
 * The domain entity itself throws DomainException if the habit is already archived.
 *
 * Imports: domain (HabitId, HabitNotFoundException, repository interface),
 *          application (DTO, mapper).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import { HabitNotFoundException } from '@/domain/exceptions/HabitNotFoundException';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { ArchiveHabitInputDTO, HabitDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class ArchiveHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: ArchiveHabitInputDTO): Promise<HabitDTO> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.id, dto.userId);
    }

    // Domain entity enforces the "already archived" invariant.
    habit.archive(new Date());

    await this.habitRepository.archive(habit);

    return HabitMapper.toDTO(habit);
  }
}
