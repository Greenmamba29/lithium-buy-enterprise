import { supabaseAdmin } from "./client.js";

export interface UserSummary {
  id: string;
  email: string | null;
}

/**
 * PostgREST cannot embed `auth.users` in a select from the public schema
 * (`buyer:auth.users(id, email)` makes the whole query fail), so user emails are
 * looked up through the Admin API instead and attached to the rows afterwards.
 */
export async function getUserSummaries(ids: Iterable<string | null | undefined>): Promise<Map<string, UserSummary>> {
  const unique = [...new Set([...ids].filter((id): id is string => typeof id === "string" && id.length > 0))];
  const out = new Map<string, UserSummary>();
  await Promise.all(
    unique.map(async (id) => {
      const { data, error } = await supabaseAdmin.auth.admin.getUserById(id);
      out.set(id, { id, email: error ? null : data.user?.email ?? null });
    })
  );
  return out;
}

/** Sets `row[as] = { id, email }` from `row[idField]` for every row. */
export async function attachUsers<T extends Record<string, any>>(
  rows: T[],
  idField: string,
  as: string
): Promise<T[]> {
  const users = await getUserSummaries(rows.map((r) => r[idField]));
  for (const row of rows) {
    const id = row[idField];
    (row as Record<string, unknown>)[as] = typeof id === "string" ? users.get(id) ?? { id, email: null } : null;
  }
  return rows;
}
