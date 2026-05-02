/**
 * APPLICATION LAYER — Use Case
 *
 * GetHabitByIdUseCase fetches a single Habit by its id, scoped to the user.
 * Throws HabitNotFoundException when the id doesn't match any persisted Habit
 * belonging to the requesting user.
 *
 * Imports: domain (HabitId, HabitNotFoundException, repository interface),
 *          application (DTO, mapper).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import { HabitNotFoundException } from '@/domain/exceptions/HabitNotFoundException';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { GetHabitInputDTO, HabitDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class GetHabitByIdUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: GetHabitInputDTO): Promise<HabitDTO> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.id, dto.userId);
    }

    return HabitMapper.toDTO(habit);
  }
}
