// Supabase client (REST, no extra dependency) — TypingWallah live-switch prep.
//
// Safety rules:
// - Guest practice NEVER depends on this file. If Supabase env is missing or
//   any call fails, the app keeps working on localStorage + Firebase fallback.
// - Only the public anon key is used here (VITE_SUPABASE_ANON_KEY, set by
//   Ritik in Vercel). The service-role key must never reach the frontend.
// - Row Level Security on Supabase decides what each user can read/write.

const env = (import.meta as { env?: Record<string, string | undefined> }).env || {};

export const SUPABASE_URL =
  env.VITE_SUPABASE_URL || 'https://ccktchfbbtfhzdrhoxof.supabase.co';
const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY || '';

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export interface SupabaseUser {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

export interface SupabaseSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // epoch ms
  user: SupabaseUser;
}

const SESSION_KEY = 'tw_supabase_session';

function toUser(raw: any): SupabaseUser {
  const meta = raw?.user_metadata || {};
  return {
    id: String(raw?.id || ''),
    email: String(raw?.email || ''),
    displayName: String(meta.display_name || meta.full_name || raw?.email?.split('@')[0] || 'Candidate'),
    emailVerified: Boolean(raw?.email_confirmed_at || raw?.confirmed_at)
  };
}

export function getStoredSupabaseSession(): SupabaseSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseSession;
    if (!parsed?.accessToken || !parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

function storeSession(session: SupabaseSession | null) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors; session simply will not persist
  }
}

async function authFetch(path: string, init: RequestInit, accessToken?: string): Promise<any> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(init.headers || {})
    }
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message =
      data?.msg || data?.message || data?.error_description || data?.error || `Supabase auth error (${res.status})`;
    throw new Error(String(message));
  }
  return data;
}

function sessionFromAuthResponse(data: any): SupabaseSession | null {
  if (!data?.access_token || !data?.user?.id) return null;
  const session: SupabaseSession = {
    accessToken: String(data.access_token),
    refreshToken: String(data.refresh_token || ''),
    expiresAt: Date.now() + Number(data.expires_in || 3600) * 1000,
    user: toUser(data.user)
  };
  storeSession(session);
  return session;
}

/** Refresh the stored session if it is expired or about to expire. */
export async function getValidSupabaseSession(): Promise<SupabaseSession | null> {
  if (!isSupabaseConfigured()) return null;
  const session = getStoredSupabaseSession();
  if (!session) return null;
  if (session.expiresAt > Date.now() + 60_000) return session;
  if (!session.refreshToken) {
    storeSession(null);
    return null;
  }
  try {
    const data = await authFetch('/token?grant_type=refresh_token', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: session.refreshToken })
    });
    return sessionFromAuthResponse(data);
  } catch {
    storeSession(null);
    return null;
  }
}

export async function supabaseSignIn(email: string, password: string): Promise<SupabaseSession> {
  const data = await authFetch('/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase(), password })
  });
  const session = sessionFromAuthResponse(data);
  if (!session) throw new Error('Supabase login failed');
  return session;
}

/**
 * Sign up. Returns a session when email confirmation is off / already
 * confirmed, or null when the user must confirm their email first.
 */
export async function supabaseSignUp(
  email: string,
  password: string,
  displayName: string
): Promise<SupabaseSession | null> {
  const data = await authFetch('/signup', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      data: { display_name: displayName.trim() || 'Candidate' }
    })
  });
  return sessionFromAuthResponse(data);
}

export async function supabaseResetPassword(email: string): Promise<void> {
  await authFetch('/recover', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase() })
  });
}

export async function supabaseSignOut(): Promise<void> {
  const session = getStoredSupabaseSession();
  storeSession(null);
  if (!session || !isSupabaseConfigured()) return;
  try {
    await authFetch('/logout', { method: 'POST' }, session.accessToken);
  } catch {
    // local session already cleared; ignore network failure
  }
}

async function restFetch(
  path: string,
  init: RequestInit,
  session: SupabaseSession | null
): Promise<any> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...init,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.accessToken || SUPABASE_ANON_KEY}`,
      ...(init.headers || {})
    }
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new Error(data?.message || `Supabase data error (${res.status})`);
  }
  return data;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs = 3000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Supabase timeout')), timeoutMs);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      }
    );
  });
}

/** Create/refresh the user's profile row (RLS: own row only). */
export async function supabaseUpsertProfile(session: SupabaseSession): Promise<void> {
  await withTimeout(
    restFetch(
      '/profiles',
      {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          id: session.user.id,
          email: session.user.email,
          display_name: session.user.displayName
        })
      },
      session
    )
  );
}

/** True when the user has an unexpired Pro entitlement row. */
export async function supabaseHasActivePro(session: SupabaseSession): Promise<boolean> {
  try {
    const rows = await withTimeout(
      restFetch(
        `/entitlements?select=expires_at&user_id=eq.${session.user.id}&expires_at=gt.${encodeURIComponent(
          new Date().toISOString()
        )}&limit=1`,
        { method: 'GET' },
        session
      )
    );
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  }
}

export interface SupabaseProgressRow {
  lessonSlug: string;
  completed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
}

/** All progress rows for the signed-in user, with lesson slugs. */
export async function supabaseFetchProgress(
  session: SupabaseSession
): Promise<SupabaseProgressRow[]> {
  const rows = await withTimeout(
    restFetch(
      `/progress?select=completed,best_wpm,best_accuracy,attempts,lessons(slug)&user_id=eq.${session.user.id}`,
      { method: 'GET' },
      session
    )
  );
  if (!Array.isArray(rows)) return [];
  return rows
    .map((r: any) => ({
      lessonSlug: String(r?.lessons?.slug || ''),
      completed: Boolean(r?.completed),
      bestWpm: Number(r?.best_wpm || 0),
      bestAccuracy: Number(r?.best_accuracy || 0),
      attempts: Number(r?.attempts || 0)
    }))
    .filter((r) => r.lessonSlug);
}

let lessonIdCache: Map<string, string> | null = null;

async function lessonIdForSlug(session: SupabaseSession, slug: string): Promise<string | null> {
  if (!lessonIdCache) {
    const rows = await withTimeout(
      restFetch('/lessons?select=id,slug&is_published=eq.true', { method: 'GET' }, session)
    );
    lessonIdCache = new Map(
      (Array.isArray(rows) ? rows : []).map((r: any) => [String(r.slug), String(r.id)])
    );
  }
  return lessonIdCache.get(slug) || null;
}

/** Upsert one lesson's progress for the signed-in user. */
export async function supabaseUpsertProgress(
  session: SupabaseSession,
  lessonSlug: string,
  values: { completed: boolean; bestWpm: number; bestAccuracy: number; attempts: number }
): Promise<void> {
  const lessonId = await lessonIdForSlug(session, lessonSlug);
  if (!lessonId) return;
  await withTimeout(
    restFetch(
      '/progress?on_conflict=user_id,lesson_id',
      {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          user_id: session.user.id,
          lesson_id: lessonId,
          completed: values.completed,
          best_wpm: values.bestWpm,
          best_accuracy: values.bestAccuracy,
          attempts: values.attempts,
          updated_at: new Date().toISOString()
        })
      },
      session
    )
  );
}

/** Record one test result for the signed-in user. */
export async function supabaseInsertResult(
  session: SupabaseSession,
  values: { language: string; wpm: number; accuracy: number; durationSeconds: number }
): Promise<void> {
  await withTimeout(
    restFetch(
      '/results',
      {
        method: 'POST',
        body: JSON.stringify({
          user_id: session.user.id,
          language: values.language,
          wpm: values.wpm,
          accuracy: values.accuracy,
          duration_seconds: values.durationSeconds
        })
      },
      session
    )
  );
}

export interface SupabaseLeaderboardRow {
  entryKey: string;
  userId: string;
  username: string;
  netWpm: number;
  grossWpm: number;
  accuracy: number;
  examName: string;
  examId: string;
  language: 'english' | 'hindi';
  challengeDate?: string;
  entryDate: string;
  updatedAt: string;
}

/**
 * Public server-verified leaderboard rows from Supabase (anon read via RLS
 * select policy on server_verified rows only). Returns [] when Supabase is
 * not configured or the table is not created yet — never fake entries.
 */
export async function supabaseFetchLeaderboard(limit = 50): Promise<SupabaseLeaderboardRow[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const rows = await withTimeout(
      restFetch(
        `/leaderboard_entries?select=entry_key,user_id,username,net_wpm,gross_wpm,accuracy,exam_name,exam_id,language,challenge_date,entry_date,updated_at&server_verified=eq.true&order=net_wpm.desc&limit=${limit}`,
        { method: 'GET' },
        null
      ),
      4000
    );
    if (!Array.isArray(rows)) return [];
    return rows.map((r: any) => ({
      entryKey: String(r.entry_key || ''),
      userId: String(r.user_id || ''),
      username: String(r.username || 'Aspirant'),
      netWpm: Number(r.net_wpm || 0),
      grossWpm: Number(r.gross_wpm || r.net_wpm || 0),
      accuracy: Number(r.accuracy || 0),
      examName: String(r.exam_name || r.exam_id || 'General Practice'),
      examId: String(r.exam_id || ''),
      language: r.language === 'hindi' ? 'hindi' : 'english',
      challengeDate: typeof r.challenge_date === 'string' ? r.challenge_date : undefined,
      entryDate: String(r.entry_date || ''),
      updatedAt: String(r.updated_at || '')
    }));
  } catch {
    return [];
  }
}
