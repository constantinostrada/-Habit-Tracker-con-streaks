/**
 * APPLICATION LAYER — Use Case
 *
 * UpdateHabitUseCase allows renaming a Habit or changing its description.
 * Field updates are optional — only provided fields are applied.
 *
 * Imports: domain (HabitId, repository interface), application (DTO, mapper, exceptions).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { HabitDTO, UpdateHabitInputDTO } from '@/application/dtos/HabitDTO';
import { NotFoundException } from '@/application/exceptions/ApplicationException';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class UpdateHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: UpdateHabitInputDTO): Promise<HabitDTO> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundException('Habit', dto.id);
    }

    if (dto.name !== undefined) {
      habit.rename(dto.name);
    }

    if (dto.description !== undefined) {
      habit.updateDescription(dto.description);
    }

    await this.habitRepository.save(habit);

    return HabitMapper.toDTO(habit);
  }
}
