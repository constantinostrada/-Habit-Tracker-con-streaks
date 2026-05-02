/**
 * INTERFACES LAYER — Next.js Home Page (Server Component)
 *
 * Fetches all habits server-side and passes them to the client HabitDashboard.
 * No business logic here — data comes through the use case pipeline.
 */

import type { ReactNode } from 'react';

import { makeGetAllHabitsUseCase } from '@/infrastructure/container';

import { HabitDashboard } from '@/interfaces/components/HabitDashboard';

export const dynamic = 'force-dynamic'; // Always fetch fresh data

export default async function HomePage(): Promise<ReactNode> {
  const useCase = makeGetAllHabitsUseCase();
  const habits = await useCase.execute();

  return (
    <main>
      <HabitDashboard initialHabits={habits} />
    </main>
  );
}
