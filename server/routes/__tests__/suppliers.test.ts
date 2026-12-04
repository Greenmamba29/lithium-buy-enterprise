import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getSuppliers } from '../suppliers';
import type { Request, Response } from 'express';

// Mock Supabase with a chainable query builder: every filter/order/range call returns
// the builder, and awaiting it resolves like a real query. (The old mock only allowed one
// exact call order, so any change to the route's query broke the test.)
vi.mock('../../db/client', () => {
  const result = { data: [], error: null, count: 0 };
  const builder: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'neq', 'in', 'ilike', 'or', 'gte', 'lte', 'order', 'range', 'limit']) {
    builder[m] = vi.fn(() => builder);
  }
  builder.single = vi.fn(() => Promise.resolve({ data: null, error: null }));
  builder.then = (resolve: (v: typeof result) => unknown, reject?: (e: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  return { supabaseAdmin: { from: vi.fn(() => builder) } };
});

describe('Supplier Routes', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockReq = {
      query: {},
    };

    mockRes = {
      json: vi.fn(),
      status: vi.fn(() => mockRes as Response),
    };
  });

  it('should return suppliers with pagination', async () => {
    const next = vi.fn();
    await getSuppliers(mockReq as Request, mockRes as Response, next);

    expect(next).not.toHaveBeenCalled();
    expect(mockRes.json).toHaveBeenCalled();
    const call = (mockRes.json as any).mock.calls[0][0];
    expect(call).toHaveProperty('data');
    expect(call).toHaveProperty('pagination');
  });
});




