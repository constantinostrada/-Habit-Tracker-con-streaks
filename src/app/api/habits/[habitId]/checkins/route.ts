/**
 * INTERFACES LAYER — Next.js Route Handler
 *
 * GET  /api/habits/[habitId]/checkins  → list check-ins in a date range
 * POST /api/habits/[habitId]/checkins  → create (or return existing) check-in
 *
 * Query params for GET:
 *   from=YYYY-MM-DD  (required)
 *   to=YYYY-MM-DD    (required)
 *
 * Body for POST (all optional):
 *   { date?: string, notes?: string }
 *
 * Authentication: userId is read from the `x-user-id` header.
 * In a production system this would be extracted from a verified JWT / session.
 *
 * Imports: application (use cases, DTOs), interfaces helpers, infrastructure container.
 */

import { type NextRequest } from 'next/server';

import {
  makeCreateCheckInUseCase,
  makeListCheckInsUseCase,
} from '@/infrastructure/container';

import { created, handleError, ok } from '@/interfaces/http/helpers/apiResponse';

interface RouteContext {
  params: { habitId: string };
}

// ─── GET /api/habits/[habitId]/checkins ───────────────────────────────────────

export async function GET(
  request: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    const userId = resolveUserId(request);
    const { searchParams } = request.nextUrl;

    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (!from || !to) {
      return Response.json(
        { success: false, error: '`from` and `to` query params are required (YYYY-MM-DD).' },
        { status: 400 },
      );
    }

    const useCase = makeListCheckInsUseCase();
    const checkIns = await useCase.execute({
      habitId: params.habitId,
      fromDate: from,
      toDate: to,
      userId,
    });

    return ok(checkIns);
  } catch (error) {
    return handleError(error);
  }
}

// ─── POST /api/habits/[habitId]/checkins ──────────────────────────────────────

export async function POST(
  request: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    const userId = resolveUserId(request);

    let date: string | undefined;
    let notes: string | undefined;

    // Body is optional — an empty body means "check-in today".
    const text = await request.text();
    if (text) {
      const body: unknown = JSON.parse(text);
      if (body && typeof body === 'object') {
        const raw = body as Record<string, unknown>;
        if (typeof raw['date'] === 'string') date = raw['date'];
        if (typeof raw['notes'] === 'string') notes = raw['notes'];
      }
    }

    const useCase = makeCreateCheckInUseCase();
    const checkIn = await useCase.execute({
      habitId: params.habitId,
      date,
      notes,
      userId,
    });

    return created(checkIn);
  } catch (error) {
    return handleError(error);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Extracts the authenticated user's id from the request.
 *
 * In production this should be replaced with proper session/JWT validation.
 * We use a header here so the route works without a full auth implementation.
 * When no header is present we fall back to a sentinel value so the ownership
 * check in use cases is skipped (the Habit entity currently has no userId field).
 */
function resolveUserId(request: NextRequest): string {
  return request.headers.get('x-user-id') ?? '__anonymous__';
}
