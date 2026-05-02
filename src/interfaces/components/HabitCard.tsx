'use client';

/**
 * INTERFACES LAYER — React Client Component
 *
 * HabitCard renders a single HabitDTO as a card with streak info
 * and action buttons. Presentation only — no business logic.
 */

import type { ReactNode } from 'react';

import type { HabitDTO } from '@/application/dtos/HabitDTO';

interface Props {
  habit: HabitDTO;
  onComplete: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function HabitCard({ habit, onComplete, onDelete }: Props): ReactNode {
  const todayISO = new Date().toISOString().slice(0, 10);
  const isCompletedToday = habit.completedDates.some((d) => d.startsWith(todayISO));

  return (
    <article
      style={{
        padding: '1.25rem 1.5rem',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius)',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap',
      }}
    >
      {/* ── Streak badge ── */}
      <div
        aria-label={`Current streak: ${habit.streak.current} days`}
        style={{
          minWidth: '4rem',
          textAlign: 'center',
          padding: '0.5rem',
          backgroundColor: 'var(--color-surface-alt)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div style={{ fontSize: '1.5rem' }}>🔥</div>
        <div
          style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            color: 'var(--color-streak)',
            lineHeight: 1,
          }}
        >
          {habit.streak.current}
        </div>
        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '0.1rem' }}>
          streak
        </div>
      </div>

      {/* ── Habit info ── */}
      <div style={{ flex: 1, minWidth: '10rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.2rem' }}>
          {habit.name}
        </h2>
        {habit.description && (
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {habit.description}
          </p>
        )}
        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.3rem' }}>
          Best streak:{' '}
          <span style={{ color: 'var(--color-text)', fontWeight: 600 }}>
            {habit.streak.longest} day{habit.streak.longest !== 1 ? 's' : ''}
          </span>{' '}
          &nbsp;·&nbsp; Frequency:{' '}
          <span style={{ textTransform: 'capitalize' }}>{habit.frequency}</span>
        </p>
      </div>

      {/* ── Actions ── */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          onClick={() => void onComplete(habit.id)}
          disabled={isCompletedToday}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            backgroundColor: isCompletedToday
              ? 'var(--color-surface-alt)'
              : 'var(--color-success)',
            color: isCompletedToday ? 'var(--color-text-muted)' : '#0f0f13',
            fontWeight: 600,
            fontSize: '0.85rem',
            opacity: isCompletedToday ? 0.6 : 1,
          }}
          title={isCompletedToday ? 'Already done today!' : 'Mark as done today'}
        >
          {isCompletedToday ? '✓ Done' : '✓ Complete'}
        </button>

        <button
          onClick={() => void onDelete(habit.id)}
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'transparent',
            color: 'var(--color-danger)',
            fontWeight: 600,
            fontSize: '0.85rem',
          }}
          title="Delete habit"
        >
          🗑
        </button>
      </div>
    </article>
  );
}
