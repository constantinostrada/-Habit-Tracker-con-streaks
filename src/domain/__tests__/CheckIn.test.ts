/**
 * DOMAIN LAYER — Unit Tests: CheckIn entity
 */

import { CheckIn } from '@/domain/entities/CheckIn';
import { DomainException } from '@/domain/exceptions/DomainException';

describe('CheckIn', () => {
  describe('create()', () => {
    it('creates a valid CheckIn with required fields', () => {
      const date = new Date('2024-07-10T00:00:00.000Z');
      const checkIn = CheckIn.create({
        id: 'ci-1',
        habitId: 'h-1',
        date,
        createdAt: new Date(),
      });

      expect(checkIn.id).toBe('ci-1');
      expect(checkIn.habitId).toBe('h-1');
      expect(checkIn.date.toISOString()).toBe('2024-07-10T00:00:00.000Z');
    });

    it('accepts optional notes', () => {
      const checkIn = CheckIn.create({
        id: 'ci-1',
        habitId: 'h-1',
        date: new Date('2024-07-10T00:00:00.000Z'),
        notes: 'Great session!',
        createdAt: new Date(),
      });
      expect(checkIn.notes).toBe('Great session!');
    });

    it('throws DomainException for empty id', () => {
      expect(() =>
        CheckIn.create({
          id: '',
          habitId: 'h-1',
          date: new Date(),
          createdAt: new Date(),
        }),
      ).toThrow(DomainException);
    });

    it('throws DomainException for empty habitId', () => {
      expect(() =>
        CheckIn.create({
          id: 'ci-1',
          habitId: '',
          date: new Date(),
          createdAt: new Date(),
        }),
      ).toThrow(DomainException);
    });
  });

  describe('normaliseDate()', () => {
    it('strips time component and returns midnight UTC', () => {
      const input = new Date('2024-07-10T15:30:00.000Z');
      const result = CheckIn.normaliseDate(input);
      expect(result.toISOString()).toBe('2024-07-10T00:00:00.000Z');
    });

    it('keeps midnight UTC dates unchanged', () => {
      const input = new Date('2024-07-10T00:00:00.000Z');
      const result = CheckIn.normaliseDate(input);
      expect(result.toISOString()).toBe('2024-07-10T00:00:00.000Z');
    });

    it('normalises dates passed as non-UTC timestamps to their UTC calendar day', () => {
      // A timestamp that is July 10 in UTC regardless of local timezone.
      const input = new Date('2024-07-10T23:59:59.999Z');
      const result = CheckIn.normaliseDate(input);
      expect(result.toISOString()).toBe('2024-07-10T00:00:00.000Z');
    });

    it('date is normalised on create()', () => {
      const checkIn = CheckIn.create({
        id: 'ci-1',
        habitId: 'h-1',
        date: new Date('2024-07-10T18:45:00.000Z'),
        createdAt: new Date(),
      });
      expect(checkIn.date.toISOString()).toBe('2024-07-10T00:00:00.000Z');
    });
  });

  describe('parseDateString()', () => {
    it('parses a valid YYYY-MM-DD string to midnight UTC', () => {
      const result = CheckIn.parseDateString('2024-07-10');
      expect(result.toISOString()).toBe('2024-07-10T00:00:00.000Z');
    });

    it('throws DomainException for invalid format', () => {
      expect(() => CheckIn.parseDateString('10/07/2024')).toThrow(DomainException);
      expect(() => CheckIn.parseDateString('2024-7-10')).toThrow(DomainException);
      expect(() => CheckIn.parseDateString('')).toThrow(DomainException);
    });

    it('throws DomainException for out-of-range day', () => {
      expect(() => CheckIn.parseDateString('2024-02-30')).toThrow(DomainException);
    });

    it('throws DomainException for invalid month', () => {
      expect(() => CheckIn.parseDateString('2024-13-01')).toThrow(DomainException);
    });
  });
});
