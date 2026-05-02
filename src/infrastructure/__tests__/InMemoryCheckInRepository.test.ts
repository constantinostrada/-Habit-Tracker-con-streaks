/**
 * INFRASTRUCTURE LAYER — Integration Tests: InMemoryCheckInRepository
 */

import { InMemoryCheckInRepository } from '@/infrastructure/repositories/InMemoryCheckInRepository';
import { CheckIn } from '@/domain/entities/CheckIn';

function makeCheckIn(
  id: string,
  habitId: string,
  dateStr: string,
  notes?: string,
): CheckIn {
  return CheckIn.create({
    id,
    habitId,
    date: CheckIn.parseDateString(dateStr),
    notes,
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
  });
}

describe('InMemoryCheckInRepository', () => {
  let repo: InMemoryCheckInRepository;

  beforeEach(() => {
    repo = new InMemoryCheckInRepository();
  });

  describe('create() & findByHabitAndDate()', () => {
    it('stores and retrieves a checkIn by habitId+date', async () => {
      const checkIn = makeCheckIn('ci-1', 'h-1', '2024-07-10');
      await repo.create(checkIn);

      const found = await repo.findByHabitAndDate(
        'h-1',
        CheckIn.parseDateString('2024-07-10'),
      );
      expect(found).not.toBeNull();
      expect(found!.id).toBe('ci-1');
    });

    it('returns null when no checkIn exists for that date', async () => {
      const result = await repo.findByHabitAndDate(
        'h-1',
        CheckIn.parseDateString('2024-07-10'),
      );
      expect(result).toBeNull();
    });

    it('returns null for a different habitId on the same date', async () => {
      await repo.create(makeCheckIn('ci-1', 'h-1', '2024-07-10'));

      const result = await repo.findByHabitAndDate(
        'h-2',
        CheckIn.parseDateString('2024-07-10'),
      );
      expect(result).toBeNull();
    });
  });

  describe('findByHabitInRange()', () => {
    it('returns only checkIns within the inclusive range', async () => {
      await repo.create(makeCheckIn('ci-1', 'h-1', '2024-07-08'));
      await repo.create(makeCheckIn('ci-2', 'h-1', '2024-07-10'));
      await repo.create(makeCheckIn('ci-3', 'h-1', '2024-07-12'));
      await repo.create(makeCheckIn('ci-4', 'h-1', '2024-07-15'));

      const results = await repo.findByHabitInRange(
        'h-1',
        CheckIn.parseDateString('2024-07-10'),
        CheckIn.parseDateString('2024-07-13'),
      );

      expect(results).toHaveLength(2);
      expect(results[0].id).toBe('ci-2');
      expect(results[1].id).toBe('ci-3');
    });

    it('returns an empty array when no checkIns fall in range', async () => {
      await repo.create(makeCheckIn('ci-1', 'h-1', '2024-07-01'));

      const results = await repo.findByHabitInRange(
        'h-1',
        CheckIn.parseDateString('2024-07-10'),
        CheckIn.parseDateString('2024-07-20'),
      );
      expect(results).toHaveLength(0);
    });

    it('excludes checkIns for a different habitId', async () => {
      await repo.create(makeCheckIn('ci-1', 'h-1', '2024-07-10'));
      await repo.create(makeCheckIn('ci-2', 'h-2', '2024-07-10'));

      const results = await repo.findByHabitInRange(
        'h-1',
        CheckIn.parseDateString('2024-07-10'),
        CheckIn.parseDateString('2024-07-10'),
      );
      expect(results).toHaveLength(1);
      expect(results[0].habitId).toBe('h-1');
    });

    it('returns results in chronological order', async () => {
      await repo.create(makeCheckIn('ci-3', 'h-1', '2024-07-12'));
      await repo.create(makeCheckIn('ci-1', 'h-1', '2024-07-10'));
      await repo.create(makeCheckIn('ci-2', 'h-1', '2024-07-11'));

      const results = await repo.findByHabitInRange(
        'h-1',
        CheckIn.parseDateString('2024-07-10'),
        CheckIn.parseDateString('2024-07-12'),
      );
      expect(results.map((c) => c.id)).toEqual(['ci-1', 'ci-2', 'ci-3']);
    });
  });

  describe('delete()', () => {
    it('removes the checkIn by id', async () => {
      const checkIn = makeCheckIn('ci-1', 'h-1', '2024-07-10');
      await repo.create(checkIn);

      await repo.delete('ci-1');

      const found = await repo.findByHabitAndDate(
        'h-1',
        CheckIn.parseDateString('2024-07-10'),
      );
      expect(found).toBeNull();
    });

    it('resolves silently when id does not exist', async () => {
      await expect(repo.delete('non-existent-id')).resolves.toBeUndefined();
    });
  });
});
