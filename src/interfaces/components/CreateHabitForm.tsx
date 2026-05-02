'use client';

/**
 * INTERFACES LAYER — React Client Component
 *
 * CreateHabitForm collects name and description from the user and calls
 * the `onSubmit` callback. Input/UX validation only (not business rules).
 */

import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

interface Props {
  onSubmit: (name: string, description: string) => Promise<void>;
}

export function CreateHabitForm({ onSubmit }: Props): ReactNode {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setValidationError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError('Please enter a habit name.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(trimmedName, description.trim());
      setName('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        padding: '1.5rem',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius)',
      }}
    >
      <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
        Add a New Habit
      </h2>

      <label htmlFor="habit-name" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
        Name <span aria-hidden>*</span>
      </label>
      <input
        id="habit-name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Morning meditation"
        maxLength={120}
        required
        style={{
          padding: '0.6rem 0.9rem',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface-alt)',
          color: 'var(--color-text)',
          fontSize: '0.95rem',
          outline: 'none',
        }}
      />

      <label
        htmlFor="habit-description"
        style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}
      >
        Description <span style={{ fontWeight: 400 }}>(optional)</span>
      </label>
      <input
        id="habit-description"
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="e.g. 10 minutes right after waking up"
        style={{
          padding: '0.6rem 0.9rem',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface-alt)',
          color: 'var(--color-text)',
          fontSize: '0.95rem',
          outline: 'none',
        }}
      />

      {validationError && (
        <p style={{ fontSize: '0.85rem', color: 'var(--color-danger)' }}>{validationError}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        style={{
          alignSelf: 'flex-start',
          padding: '0.6rem 1.4rem',
          borderRadius: 'var(--radius-sm)',
          border: 'none',
          backgroundColor: submitting ? 'var(--color-surface-alt)' : 'var(--color-primary)',
          color: '#fff',
          fontWeight: 600,
          fontSize: '0.9rem',
          opacity: submitting ? 0.7 : 1,
        }}
      >
        {submitting ? 'Adding…' : '+ Add Habit'}
      </button>
    </form>
  );
}
