import "server-only";
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import type { FlavorOptionId } from "@/lib/catalog";

// Waitlist storage in Upstash Redis (add it from Vercel → Storage →
// "Upstash for Redis"; the integration sets the env vars for you).
//
//   waitlist:emails    sorted set  email → signup time (ms)
//   waitlist:flavor    hash        email → favourite flavor
//   waitlist:votes     hash        flavor → number of signups
//
// Without Redis env vars, `next dev` falls back to an in-memory list so the
// form can be tried locally. Production refuses signups instead of
// silently dropping them.

const KEY_EMAILS = "waitlist:emails";
const KEY_FLAVOR = "waitlist:flavor";
const KEY_VOTES = "waitlist:votes";
const RATE_LIMIT = 8; // signups per IP per hour

export type JoinResult =
  | { ok: true; position: number; alreadyJoined: boolean }
  | { ok: false; reason: "unconfigured" | "rate_limited" };

export type WaitlistEntry = { email: string; flavor: string; joinedAt: string };

function hasRedisEnv() {
  return Boolean(
    (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) &&
      (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN),
  );
}

let redis: Redis | null = null;
function getRedis(): Redis | null {
  if (!hasRedisEnv()) return null;
  redis ??= Redis.fromEnv();
  return redis;
}

const devMemory = new Map<string, { flavor: string; at: number }>();
const devFallbackEnabled = () => process.env.NODE_ENV !== "production";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns a normalized email, or null when it isn't plausibly valid. */
export function normalizeEmail(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

export async function joinWaitlist(email: string, flavor: FlavorOptionId, ip: string | null): Promise<JoinResult> {
  const db = getRedis();

  if (!db) {
    if (!devFallbackEnabled()) return { ok: false, reason: "unconfigured" };
    const existing = devMemory.get(email);
    if (!existing) devMemory.set(email, { flavor, at: Date.now() });
    const position = [...devMemory.keys()].indexOf(email) + 1;
    console.log(`[waitlist:dev] ${existing ? "already joined" : "joined"} #${position} (${flavor})`);
    return { ok: true, position, alreadyJoined: Boolean(existing) };
  }

  if (ip) {
    // Store a hash, not the raw IP.
    const key = `waitlist:rl:${createHash("sha256").update(ip).digest("hex").slice(0, 32)}`;
    const hits = await db.incr(key);
    if (hits === 1) await db.expire(key, 60 * 60);
    if (hits > RATE_LIMIT) return { ok: false, reason: "rate_limited" };
  }

  const added = await db.zadd(KEY_EMAILS, { nx: true }, { score: Date.now(), member: email });
  if (added) {
    await Promise.all([db.hset(KEY_FLAVOR, { [email]: flavor }), db.hincrby(KEY_VOTES, flavor, 1)]);
  }
  const rank = await db.zrank(KEY_EMAILS, email);
  return { ok: true, position: (rank ?? 0) + 1, alreadyJoined: !added };
}

export async function listWaitlist(): Promise<WaitlistEntry[] | null> {
  const db = getRedis();
  if (!db) {
    if (!devFallbackEnabled()) return null;
    return [...devMemory.entries()].map(([email, v]) => ({
      email,
      flavor: v.flavor,
      joinedAt: new Date(v.at).toISOString(),
    }));
  }
  const [rows, flavors] = await Promise.all([
    db.zrange<(string | number)[]>(KEY_EMAILS, 0, -1, { withScores: true }),
    db.hgetall<Record<string, string>>(KEY_FLAVOR),
  ]);
  const entries: WaitlistEntry[] = [];
  for (let i = 0; i < rows.length; i += 2) {
    const email = String(rows[i]);
    entries.push({
      email,
      flavor: flavors?.[email] ?? "",
      joinedAt: new Date(Number(rows[i + 1])).toISOString(),
    });
  }
  return entries;
}
