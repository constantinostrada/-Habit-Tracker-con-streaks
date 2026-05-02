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
    const dto: HabitDTO = {
      id: habit.id.value,
      userId: habit.userId,
      name: habit.name,
      description: habit.description,
      frequencyType: habit.frequency.type,
      frequencyTarget: habit.frequency.target,
      color: habit.color,
      icon: habit.icon,
      streak: {
        current: habit.streak.current,
        longest: habit.streak.longest,
      },
      completedDates: habit.completedDates.map((d) => d.toISOString()),
      createdAt: habit.createdAt.toISOString(),
      updatedAt: habit.updatedAt.toISOString(),
    };

    if (habit.reminderTime !== undefined) {
      dto.reminderTime = habit.reminderTime;
    }

    if (habit.archivedAt !== undefined) {
      dto.archivedAt = habit.archivedAt.toISOString();
    }

    return dto;
  }

  static toDTOList(habits: Habit[]): HabitDTO[] {
    return habits.map(HabitMapper.toDTO);
  }
}
