/**
 * APPLICATION LAYER — Unit Tests: ListCheckInsUseCase
 */

import { ListCheckInsUseCase } from '@/application/use-cases/ListCheckInsUseCase';
import { CheckIn } from '@/domain/entities/CheckIn';
import { Habit } from '@/domain/entities/Habit';
import { HabitId } from '@/domain/value-objects/HabitId';
import { Streak } from '@/domain/value-objects/Streak';
import { DomainException } from '@/domain/exceptions/DomainException';
import type { IHabitRepository } from '@/domain/repositories/IHabitRepository';
import type { ICheckInRepository } from '@/domain/repositories/ICheckInRepository';
import {
  ForbiddenException,
  NotFoundException,
} from '@/application/exceptions/ApplicationException';

// ─── Stubs ────────────────────────────────────────────────────────────────────

class StubHabitRepository implements IHabitRepository {
  private habits = new Map<string, Habit>();
  seed(habit: Habit): void { this.habits.set(habit.id.value, habit); }
  async save(habit: Habit): Promise<void> { this.habits.set(habit.id.value, habit); }
  async findById(id: HabitId): Promise<Habit | null> { return this.habits.get(id.value) ?? null; }
  async findAll(): Promise<Habit[]> { return Array.from(this.habits.values()); }
  async delete(id: HabitId): Promise<void> { this.habits.delete(id.value); }
}

class StubCheckInRepository implements ICheckInRepository {
  private store: CheckIn[] = [];

  seed(...checkIns: CheckIn[]): void {
    this.store.push(...checkIns);
  }

  async findByHabitAndDate(habitId: string, date: Date): Promise<CheckIn | null> {
    return (
      this.store.find(
        (c) => c.habitId === habitId && c.date.getTime() === date.getTime(),
      ) ?? null
    );
  }
  async findByHabitInRange(habitId: string, from: Date, to: Date): Promise<CheckIn[]> {
    return this.store
      .filter((c) => c.habitId === habitId && c.date >= from && c.date <= to)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }
  async create(checkIn: CheckIn): Promise<void> { this.store.push(checkIn); }
  async delete(id: string): Promise<void> {
    this.store = this.store.filter((c) => c.id !== id);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeHabit(id = 'h-1', overrides: Record<string, unknown> = {}): Habit {
  const habit = Habit.create({
    id: HabitId.of(id),
    name: 'Exercise',
    description: '',
    frequency: 'daily',
    streak: Streak.zero(),
    completedDates: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  Object.assign(habit as unknown as Record<string, unknown>, overrides);
  return habit;
}

function makeCheckIn(id: string, habitId: string, dateStr: string): CheckIn {
  return CheckIn.create({
    id,
    habitId,
    date: CheckIn.parseDateString(dateStr),
    createdAt: new Date(),
  });
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ListCheckInsUseCase', () => {
  let habitRepo: StubHabitRepository;
  let checkInRepo: StubCheckInRepository;
  let useCase: ListCheckInsUseCase;

  beforeEach(() => {
    habitRepo = new StubHabitRepository();
    checkInRepo = new StubCheckInRepository();
    useCase = new ListCheckInsUseCase(checkInRepo, habitRepo);
  });

  it('throws NotFoundException when habit does not exist', async () => {
    await expect(
      useCase.execute({
        habitId: 'h-999',
        fromDate: '2024-07-01',
        toDate: '2024-07-31',
        userId: 'u-1',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('returns checkIns within the range as DTOs', async () => {
    habitRepo.seed(makeHabit('h-1'));
    checkInRepo.seed(
      makeCheckIn('ci-1', 'h-1', '2024-07-10'),
      makeCheckIn('ci-2', 'h-1', '2024-07-15'),
      makeCheckIn('ci-3', 'h-1', '2024-08-01'), // out of range
    );

    const result = await useCase.execute({
      habitId: 'h-1',
      fromDate: '2024-07-01',
      toDate: '2024-07-31',
      userId: 'u-1',
    });

    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('ci-1');
    expect(result[1].id).toBe('ci-2');
  });

  it('returns an empty array when no checkIns exist for the range', async () => {
    habitRepo.seed(makeHabit('h-1'));

    const result = await useCase.execute({
      habitId: 'h-1',
      fromDate: '2024-07-01',
      toDate: '2024-07-31',
      userId: 'u-1',
    });

    expect(result).toHaveLength(0);
  });

  it('throws DomainException when fromDate is after toDate', async () => {
    habitRepo.seed(makeHabit('h-1'));

    await expect(
      useCase.execute({
        habitId: 'h-1',
        fromDate: '2024-07-31',
        toDate: '2024-07-01',
        userId: 'u-1',
      }),
    ).rejects.toThrow(DomainException);
  });

  it('throws DomainException for invalid date format', async () => {
    habitRepo.seed(makeHabit('h-1'));

    await expect(
      useCase.execute({
        habitId: 'h-1',
        fromDate: 'not-a-date',
        toDate: '2024-07-31',
        userId: 'u-1',
      }),
    ).rejects.toThrow(DomainException);
  });

  it('throws ForbiddenException when userId does not match habit owner', async () => {
    habitRepo.seed(makeHabit('h-1', { userId: 'owner-1' }));

    await expect(
      useCase.execute({
        habitId: 'h-1',
        fromDate: '2024-07-01',
        toDate: '2024-07-31',
        userId: 'intruder-99',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('includes checkIns on the boundary dates (inclusive range)', async () => {
    habitRepo.seed(makeHabit('h-1'));
    checkInRepo.seed(
      makeCheckIn('ci-1', 'h-1', '2024-07-01'), // boundary start
      makeCheckIn('ci-2', 'h-1', '2024-07-31'), // boundary end
    );

    const result = await useCase.execute({
      habitId: 'h-1',
      fromDate: '2024-07-01',
      toDate: '2024-07-31',
      userId: 'u-1',
    });

    expect(result).toHaveLength(2);
  });
});
