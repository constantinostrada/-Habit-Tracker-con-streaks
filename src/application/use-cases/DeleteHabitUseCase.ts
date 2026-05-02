/**
 * APPLICATION LAYER — Use Case
 *
 * DeleteHabitUseCase removes a Habit from the store.
 * Throws NotFoundException if the Habit does not exist.
 *
 * Imports: domain (HabitId, repository interface), application (DTO, exceptions).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { DeleteHabitInputDTO } from '@/application/dtos/HabitDTO';
import { NotFoundException } from '@/application/exceptions/ApplicationException';

export class DeleteHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: DeleteHabitInputDTO): Promise<void> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId);

    if (!habit) {
      throw new NotFoundException('Habit', dto.id);
    }

    await this.habitRepository.delete(habitId);
  }
}
