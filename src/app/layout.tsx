/**
 * INTERFACES LAYER — Next.js Root Layout
 *
 * Sets up global metadata and injects the shared CSS.
 */

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import '@/app/globals.css';

export const metadata: Metadata = {
  title: 'Habit Tracker con Streaks',
  description:
    'Track your daily habits and maintain streaks with this clean-architecture Next.js app.',
};

export default function RootLayout({ children }: { children: ReactNode }): ReactNode {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
