/**
 * APPLICATION LAYER — Use Case
 *
 * DeleteHabitUseCase removes a Habit from the store, scoped to the owning user.
 * Throws HabitNotFoundException if the Habit does not exist for that user.
 *
 * Imports: domain (HabitId, HabitNotFoundException, repository interface),
 *          application (DTO).
 */

import { HabitId } from '@/domain/value-objects/HabitId';
import { HabitNotFoundException } from '@/domain/exceptions/HabitNotFoundException';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';

import type { DeleteHabitInputDTO } from '@/application/dtos/HabitDTO';

export class DeleteHabitUseCase {
  constructor(private readonly habitRepository: IHabitRepository) {}

  async execute(dto: DeleteHabitInputDTO): Promise<void> {
    const habitId = HabitId.of(dto.id);
    const habit = await this.habitRepository.findById(habitId, dto.userId);

    if (!habit) {
      throw new HabitNotFoundException(dto.id, dto.userId);
    }

    await this.habitRepository.delete(habitId);
  }
}
