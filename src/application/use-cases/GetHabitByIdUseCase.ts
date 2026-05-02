/**
 * APPLICATION LAYER — Use Case
 *
 * GetHabitByIdUseCase fetches a single Habit by its id.
 * Throws NotFoundException when the id doesn't match any persisted Habit.
 *
 * Imports: domain (HabitId, repository interface), application (DTO, mapper, exceptions).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { GetHabitInputDTO, HabitDTO } from '@/application/dtos/HabitDTO';
import { NotFoundException } from '@/application/exceptions/ApplicationException';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class GetHabitByIdUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: GetHabitInputDTO): Promise<HabitDTO> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundException('Habit', dto.id);
    }

    return HabitMapper.toDTO(habit);
  }
}
