// Optional Supabase Auth & RLS Cloud Sync Client
// Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY strictly from runtime environment variables.
// Falls back cleanly to Guest Mode (localStorage only) when credentials are absent.

import { assertNoSensitiveIds, stripOrBlockSensitiveIds, sanitizeText } from './guards.js';

let cachedClient = null;
let cachedEnvSignature = '';

export function readSupabaseEnv(customEnv = null) {
  const sources = [
    customEnv,
    typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : null,
    typeof globalThis !== 'undefined' && globalThis.__PILGRIMMATE_ENV__ ? globalThis.__PILGRIMMATE_ENV__ : null,
    typeof globalThis !== 'undefined' && globalThis.process?.env ? globalThis.process.env : null
  ].filter(Boolean);

  let url = '';
  let anonKey = '';
  for (const src of sources) {
    if (!url && typeof src.VITE_SUPABASE_URL === 'string') url = src.VITE_SUPABASE_URL.trim();
    if (!anonKey && typeof src.VITE_SUPABASE_ANON_KEY === 'string') anonKey = src.VITE_SUPABASE_ANON_KEY.trim();
  }
  // Normalize if someone pastes the PostgREST endpoint URL instead of the base project URL
  url = url.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  return { url, anonKey };
}

export function isSupabaseConfigured(customEnv = null) {
  const { url, anonKey } = readSupabaseEnv(customEnv);
  if (!url || !anonKey) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

async function loadSupabaseCreateClient() {
  // Prefer local npm package (Node tests / Vite bundler), fall back to pinned jsDelivr ESM on static hosts
  try {
    const mod = await import('@supabase/supabase-js');
    if (typeof mod?.createClient === 'function') return mod.createClient;
  } catch {
    // Pure static browser without bundler uses jsDelivr ESM module
  }
  const cdnMod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  return cdnMod.createClient;
}

export async function getSupabaseClient({ env = null, createClientFn = null } = {}) {
  if (!isSupabaseConfigured(env)) return null;
  const { url, anonKey } = readSupabaseEnv(env);
  const sig = `${url}|${anonKey.slice(0, 8)}`;
  if (cachedClient && cachedEnvSignature === sig && !createClientFn) {
    return cachedClient;
  }

  const factory = createClientFn || (await loadSupabaseCreateClient());
  const client = factory(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  if (!createClientFn) {
    cachedClient = client;
    cachedEnvSignature = sig;
  }
  return client;
}

export async function getCurrentSession(deps = {}) {
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return null;
  const { data, error } = await client.auth.getSession();
  if (error) return null;
  return data?.session || null;
}

export async function signInWithGoogle(deps = {}) {
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) throw new Error('Supabase Auth is not configured. Continue in Guest Mode or configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.');
  const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined;
  return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
}

export async function signInWithEmailOtp(email, deps = {}) {
  const cleanEmail = sanitizeText(email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter a valid email address.');
  }
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) throw new Error('Supabase Auth is not configured. Continue in Guest Mode or configure environment variables.');
  const emailRedirectTo = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined;
  return client.auth.signInWithOtp({ email: cleanEmail, options: { emailRedirectTo } });
}

export async function verifyEmailOtp(email, token, deps = {}) {
  const cleanEmail = sanitizeText(email, 160).toLowerCase();
  const cleanToken = sanitizeText(token, 12).replace(/\s+/g, '');
  if (!cleanEmail || !/^\d{6,8}$/.test(cleanToken)) {
    throw new Error('Enter the valid 6-digit OTP code from your email.');
  }
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) throw new Error('Supabase Auth is not configured.');
  return client.auth.verifyOtp({ email: cleanEmail, token: cleanToken, type: 'email' });
}

export async function signOutSession(deps = {}) {
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return { error: null };
  return client.auth.signOut();
}

/**
 * Builds and validates a zero-server-ID cloud itinerary payload before any Supabase write.
 */
export function buildSafeCloudItineraryPayload(tripRecord, userId) {
  const payload = {
    user_id: userId,
    title: sanitizeText(tripRecord?.title || 'Pilgrimage Itinerary', 180),
    temples_json: Array.isArray(tripRecord?.templeIds) ? tripRecord.templeIds.map((t) => sanitizeText(t, 60)) : [],
    travel_dates: {
      startDate: sanitizeText(tripRecord?.input?.startDate || '', 20),
      days: Number(tripRecord?.input?.days) || 1,
      originId: sanitizeText(tripRecord?.input?.originId || '', 40),
      totalInr: Number(tripRecord?.totalInr) || 0,
      totalDistanceKm: Number(tripRecord?.totalDistanceKm) || 0,
      totalPilgrims: Number(tripRecord?.input?.totalPilgrims) || 1,
      // Keep raw trip metadata passed in callers scanned too so tests/accidental fields get blocked
      ...(tripRecord?.extra ? { extra: tripRecord.extra } : {})
    }
  };
  // Strictly block any Aadhaar, PAN, Passport, OTP, or prohibited government ID field keys
  assertNoSensitiveIds(tripRecord);
  assertNoSensitiveIds(payload);
  return payload;
}

export async function upsertCloudItinerary(tripRecord, deps = {}) {
  // Always run the zero-server ID guard even before checking Supabase session
  assertNoSensitiveIds(tripRecord);
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return { synced: false, reason: 'guest_mode' };
  const session = await getCurrentSession({ client });
  if (!session?.user?.id) return { synced: false, reason: 'unauthenticated' };

  const payload = buildSafeCloudItineraryPayload(tripRecord, session.user.id);
  const { data, error } = await client.from('saved_itineraries').insert(payload).select().single();
  if (error) throw error;
  await logSecurityEvent('itinerary_saved', { title: payload.title, templesCount: payload.temples_json.length }, { client });
  return { synced: true, data };
}

export async function fetchCloudItineraries(deps = {}) {
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return [];
  const session = await getCurrentSession({ client });
  if (!session?.user?.id) return [];
  const { data, error } = await client
    .from('saved_itineraries')
    .select('id, title, temples_json, travel_dates, created_at, updated_at')
    .order('updated_at', { ascending: false })
    .limit(25);
  if (error) throw error;
  return data || [];
}

export async function deleteCloudItinerary(cloudId, deps = {}) {
  if (!cloudId) return { deleted: false };
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return { deleted: false };
  const { error } = await client.from('saved_itineraries').delete().eq('id', cloudId);
  if (error) throw error;
  await logSecurityEvent('itinerary_deleted', { cloudId: String(cloudId).slice(0, 40) }, { client });
  return { deleted: true };
}

export async function logSecurityEvent(eventType, metadata = {}, deps = {}) {
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return { logged: false, reason: 'guest_mode' };
  const session = await getCurrentSession({ client });
  if (!session?.user?.id) return { logged: false, reason: 'unauthenticated' };
  const safeMeta = stripOrBlockSensitiveIds(metadata || {}, { mode: 'strip' });
  const { error } = await client.from('security_audit_logs').insert({
    user_id: session.user.id,
    event_type: sanitizeText(eventType, 80),
    metadata_json: safeMeta
  });
  return { logged: !error, error: error || null };
}

export async function fetchSecurityAuditLogs(limit = 15, deps = {}) {
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return [];
  const session = await getCurrentSession({ client });
  if (!session?.user?.id) return [];
  const { data, error } = await client
    .from('security_audit_logs')
    .select('id, event_type, metadata_json, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function deleteAllCloudUserData(deps = {}) {
  const client = deps.client !== undefined ? deps.client : await getSupabaseClient(deps);
  if (!client) return { deleted: false, reason: 'guest_mode' };
  const session = await getCurrentSession({ client });
  if (!session?.user?.id) return { deleted: false, reason: 'unauthenticated' };

  const uid = session.user.id;
  const r1 = await client.from('saved_itineraries').delete().eq('user_id', uid);
  if (r1?.error) throw r1.error;
  const r2 = await client.from('security_audit_logs').delete().eq('user_id', uid);
  if (r2?.error) throw r2.error;
  return { deleted: true };
}
