'use client';

/**
 * INTERFACES LAYER — React Client Component
 *
 * HabitDashboard is the top-level UI orchestrator.
 * It holds UI state (optimistic list), dispatches API calls,
 * and renders child components.
 *
 * Rules:
 *  - No business logic. No direct repository access.
 *  - Calls REST endpoints (which call use cases).
 *  - Receives initial data as a DTO prop (no domain types).
 */

import { useState } from 'react';
import type { ReactNode } from 'react';

import type { HabitDTO } from '@/application/dtos/HabitDTO';

import { CreateHabitForm } from '@/interfaces/components/CreateHabitForm';
import { HabitCard } from '@/interfaces/components/HabitCard';

interface Props {
  initialHabits: HabitDTO[];
}

export function HabitDashboard({ initialHabits }: Props): ReactNode {
  const [habits, setHabits] = useState<HabitDTO[]>(initialHabits);
  const [error, setError] = useState<string | null>(null);

  // ── Create ──────────────────────────────────────────────────────────────

  async function handleCreate(name: string, description: string): Promise<void> {
    setError(null);
    const res = await fetch('/api/habits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, frequency: 'daily' }),
    });
    const json = await res.json() as { success: boolean; data?: HabitDTO; error?: string };
    if (!json.success || !json.data) {
      setError(json.error ?? 'Failed to create habit.');
      return;
    }
    setHabits((prev) => [json.data!, ...prev]);
  }

  // ── Complete ─────────────────────────────────────────────────────────────

  async function handleComplete(id: string): Promise<void> {
    setError(null);
    const res = await fetch(`/api/habits/${id}/complete`, { method: 'POST' });
    const json = await res.json() as { success: boolean; data?: HabitDTO; error?: string };
    if (!json.success || !json.data) {
      setError(json.error ?? 'Failed to mark habit as complete.');
      return;
    }
    setHabits((prev) => prev.map((h) => (h.id === id ? json.data! : h)));
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  async function handleDelete(id: string): Promise<void> {
    setError(null);
    const res = await fetch(`/api/habits/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const json = await res.json() as { error?: string };
      setError(json.error ?? 'Failed to delete habit.');
      return;
    }
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="container" style={{ paddingBlock: '2rem' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>
          🔥 Habit Tracker
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
          Build streaks. Stay consistent.
        </p>
      </header>

      <CreateHabitForm onSubmit={handleCreate} />

      {error && (
        <div
          role="alert"
          style={{
            marginTop: '1rem',
            padding: '0.75rem 1rem',
            backgroundColor: '#3b1919',
            border: '1px solid var(--color-danger)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-danger)',
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      {habits.length === 0 ? (
        <p
          style={{
            marginTop: '3rem',
            textAlign: 'center',
            color: 'var(--color-text-muted)',
          }}
        >
          No habits yet. Create your first one above! 👆
        </p>
      ) : (
        <ul
          style={{
            listStyle: 'none',
            display: 'grid',
            gap: '1rem',
            marginTop: '1.5rem',
          }}
        >
          {habits.map((habit) => (
            <li key={habit.id}>
              <HabitCard
                habit={habit}
                onComplete={handleComplete}
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
