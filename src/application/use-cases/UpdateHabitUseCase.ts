/**
 * APPLICATION LAYER — Use Case
 *
 * UpdateHabitUseCase applies partial updates to an existing Habit.
 * Only provided fields are applied; others remain unchanged.
 *
 * Imports: domain (HabitId, HabitNotFoundException, repository interface),
 *          application (DTO, mapper).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import { HabitNotFoundException } from '@/domain/exceptions/HabitNotFoundException';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { HabitDTO, UpdateHabitInputDTO } from '@/application/dtos/HabitDTO';
import { HabitMapper } from '@/application/mappers/HabitMapper';

export class UpdateHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: UpdateHabitInputDTO): Promise<HabitDTO> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.id, dto.userId);
    }

    if (dto.name !== undefined) {
      habit.rename(dto.name);
    }

    if (dto.description !== undefined) {
      habit.updateDescription(dto.description);
    }

    if (dto.frequencyType !== undefined && dto.frequencyTarget !== undefined) {
      habit.updateFrequency(dto.frequencyType, dto.frequencyTarget);
    }

    if (dto.color !== undefined) {
      habit.updateColor(dto.color);
    }

    if (dto.icon !== undefined) {
      habit.updateIcon(dto.icon);
    }

    // null explicitly clears the reminder; undefined means "leave as-is".
    if (dto.reminderTime !== undefined) {
      habit.updateReminderTime(dto.reminderTime ?? undefined);
    }

    await this.habitRepository.update(habit);

    return HabitMapper.toDTO(habit);
  }
}
