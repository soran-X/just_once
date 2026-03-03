/**
 * Unified async DB interface.
 *
 * Behaviour is controlled by environment variables:
 *   - If NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY are set
 *     → uses Supabase (persistent, production-ready)
 *   - Otherwise
 *     → uses an in-memory Map (local dev, no setup required)
 *
 * To switch, just add/remove the two Supabase keys in .env.local and restart.
 */

import { createClient } from "@supabase/supabase-js";

// ── In-memory backend ────────────────────────────────────────────────────────
// Attach to `global` so the Map survives Next.js hot-module reloads in dev.
// Without this, every file save wipes all in-flight secrets.

declare global {
  // eslint-disable-next-line no-var
  var __secretStore: Map<string, string> | undefined;
}

const memStore: Map<string, string> =
  global.__secretStore ?? (global.__secretStore = new Map());

const memDb = {
  async insert(id: string, content: string): Promise<void> {
    memStore.set(id, content);
  },
  async exists(id: string): Promise<boolean> {
    return memStore.has(id);
  },
  async get(id: string): Promise<string | undefined> {
    return memStore.get(id);
  },
  async delete(id: string): Promise<void> {
    memStore.delete(id);
  },
};

// ── Supabase backend ─────────────────────────────────────────────────────────

function makeSupabaseDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const client = createClient(url, key);

  return {
    async insert(id: string, content: string): Promise<void> {
      const { error } = await client.from("secrets").insert({ id, content });
      if (error) throw new Error(error.message);
    },
    async exists(id: string): Promise<boolean> {
      const { data, error } = await client
        .from("secrets")
        .select("id")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data !== null;
    },
    async get(id: string): Promise<string | undefined> {
      const { data, error } = await client
        .from("secrets")
        .select("content")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data?.content ?? undefined;
    },
    async delete(id: string): Promise<void> {
      const { error } = await client
        .from("secrets")
        .delete()
        .eq("id", id);
      if (error) throw new Error(error.message);
    },
  };
}

// ── Auto-select backend ──────────────────────────────────────────────────────

const useSupabase =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const db = useSupabase ? makeSupabaseDb() : memDb;

export const storageBackend = useSupabase ? "supabase" : "memory";

