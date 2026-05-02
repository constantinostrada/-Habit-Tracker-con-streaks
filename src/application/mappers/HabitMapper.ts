/**
 * APPLICATION LAYER — Mapper
 *
 * Translates Habit domain entities → HabitDTOs.
 * Keeps domain types out of the interfaces layer.
 *
 * Imports: domain (Habit), application (HabitDTO).
 */

import type { Habit } from '@/domain/entities/Habit';

import type { HabitDTO } from '@/application/dtos/HabitDTO';

export class HabitMapper {
  static toDTO(habit: Habit): HabitDTO {
    return {
      id: habit.id.value,
      name: habit.name,
      description: habit.description,
      frequency: habit.frequency,
      streak: {
        current: habit.streak.current,
        longest: habit.streak.longest,
      },
      completedDates: habit.completedDates.map((d) => d.toISOString()),
      createdAt: habit.createdAt.toISOString(),
      updatedAt: habit.updatedAt.toISOString(),
    };
  }

  static toDTOList(habits: Habit[]): HabitDTO[] {
    return habits.map(HabitMapper.toDTO);
  }
}
