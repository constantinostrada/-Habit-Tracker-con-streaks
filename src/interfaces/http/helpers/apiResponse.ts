/**
 * INTERFACES LAYER — HTTP Response Helpers
 *
 * Thin utilities for constructing consistent JSON responses.
 * Business logic must NOT live here.
 *
 * Imports: application exceptions, domain exceptions (to map them to HTTP status codes).
 */

import { NextResponse } from 'next/server';

import { ApplicationException, NotFoundException } from '@/application/exceptions/ApplicationException';
import { DomainException } from '@/domain/exceptions/DomainException';
import { HabitNotFoundException } from '@/domain/exceptions/HabitNotFoundException';

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function created<T>(data: T): NextResponse {
  return ok(data, 201);
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export function handleError(error: unknown): NextResponse {
  if (error instanceof HabitNotFoundException) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 404 },
    );
  }

  if (error instanceof NotFoundException) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 404 },
    );
  }

  if (error instanceof DomainException) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 422 },
    );
  }

  if (error instanceof ApplicationException) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 },
    );
  }

  // Unknown / unexpected errors — log and return 500.
  console.error('[API Error]', error);
  return NextResponse.json(
    { success: false, error: 'An unexpected error occurred.' },
    { status: 500 },
  );
}
