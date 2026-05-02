/**
 * INFRASTRUCTURE LAYER — Integration Tests: InMemoryHabitRepository
 */

import { InMemoryHabitRepository } from '@/infrastructure/repositories/InMemoryHabitRepository';
import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';

function makeHabit(id: string, name: string): Habit {
  const now = new Date('2024-01-01T00:00:00Z');
  return Habit.create({
    id: HabitId.of(id),
    name,
    description: '',
    frequency: 'daily',
    streak: Streak.zero(),
    completedDates: [],
    createdAt: now,
    updatedAt: now,
  });
}

describe('InMemoryHabitRepository', () => {
  let repo: InMemoryHabitRepository;

  beforeEach(() => {
    repo = new InMemoryHabitRepository();
  });

  it('saves and retrieves a habit by id', async () => {
    const habit = makeHabit('h-1', 'Meditate');
    await repo.save(habit);

    const found = await repo.findById(HabitId.of('h-1'));
    expect(found).not.toBeNull();
    expect(found!.name).toBe('Meditate');
  });

  it('returns null when habit is not found', async () => {
    const result = await repo.findById(HabitId.of('non-existent'));
    expect(result).toBeNull();
  });

  it('returns all saved habits', async () => {
    await repo.save(makeHabit('h-1', 'Run'));
    await repo.save(makeHabit('h-2', 'Read'));

    const all = await repo.findAll();
    expect(all).toHaveLength(2);
  });

  it('overwrites an existing habit on save (upsert)', async () => {
    const habit = makeHabit('h-1', 'Walk');
    await repo.save(habit);

    habit.rename('Run');
    await repo.save(habit);

    const all = await repo.findAll();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe('Run');
  });

  it('deletes a habit by id', async () => {
    await repo.save(makeHabit('h-1', 'Stretch'));
    await repo.delete(HabitId.of('h-1'));

    const result = await repo.findById(HabitId.of('h-1'));
    expect(result).toBeNull();
  });

  it('does not expose internal store references (deep clone)', async () => {
    const habit = makeHabit('h-1', 'Yoga');
    await repo.save(habit);

    const found1 = await repo.findById(HabitId.of('h-1'));
    const found2 = await repo.findById(HabitId.of('h-1'));

    // Two separate lookups should yield separate object instances.
    expect(found1).not.toBe(found2);
  });
});
