import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  sanitizeText,
  sanitizeUrl,
  detectSensitiveGovernmentIds,
  stripOrBlockSensitiveIds,
  assertNoSensitiveIds,
  createThrottle
} from '../../src/security/guards.js';
import {
  isSupabaseConfigured,
  getSupabaseClient,
  getCurrentSession,
  upsertCloudItinerary,
  fetchCloudItineraries,
  deleteAllCloudUserData,
  buildSafeCloudItineraryPayload
} from '../../src/security/supabase-client.js';
import { createInactivityTimer } from '../../src/security/session-timer.js';
import {
  loadAppState,
  saveTripRecord,
  appendLocalAuditLog,
  clearAllLocalData
} from '../../src/storage/trip-store.js';

const ROOT_DIR = path.resolve(import.meta.dirname, '../..');

test('Zero-server guard blocks Aadhaar, PAN, Passport, and forbidden ID keys from cloud sync', async () => {
  const safeTrip = {
    id: 'trip_1',
    title: 'Tirupati Family Trip (3d)',
    templeIds: ['ttd', 'srisailam'],
    totalInr: 25000,
    totalDistanceKm: 420,
    input: { originId: 'hyderabad', startDate: '2027-01-20', days: 3, totalPilgrims: 5 }
  };
  assert.equal(detectSensitiveGovernmentIds(safeTrip).length, 0);
  const safePayload = buildSafeCloudItineraryPayload(safeTrip, 'user-uuid-1');
  assert.equal(safePayload.user_id, 'user-uuid-1');

  const samples = [
    { ...safeTrip, title: 'My trip 2345 6789 0123' },
    { ...safeTrip, title: 'PAN ABCDE1234F note' },
    { ...safeTrip, title: 'Passport M1234567' },
    { ...safeTrip, aadhaar: '234567890123' },
    { ...safeTrip, extra: { panNumber: 'ABCDE1234F' } },
    { ...safeTrip, extra: { otp: '654321' } }
  ];

  let cloudWriteCalled = false;
  const mockClient = {
    auth: {
      async getSession() {
        return { data: { session: { user: { id: 'user-uuid-1' } } }, error: null };
      }
    },
    from() {
      cloudWriteCalled = true;
      throw new Error('Should never reach Supabase write!');
    }
  };

  for (const bad of samples) {
    assert.throws(() => assertNoSensitiveIds(bad), (err) => err.code === 'SENSITIVE_ID_BLOCKED');
    await assert.rejects(
      () => upsertCloudItinerary(bad, { client: mockClient }),
      (err) => err.code === 'SENSITIVE_ID_BLOCKED'
    );
  }
  assert.equal(cloudWriteCalled, false, 'Blocked payloads must never touch client.from()');

  const stripped = stripOrBlockSensitiveIds(
    { title: 'Trip 2345 6789 0123', aadhaar: '234567890123', note: 'PAN ABCDE1234F' },
    { mode: 'strip' }
  );
  assert.equal('aadhaar' in stripped, false);
  assert.match(stripped.title, /\[REDACTED_AADHAAR\]/);
  assert.match(stripped.note, /\[REDACTED_PAN\]/);
});

test('Guest Mode works cleanly without Supabase credentials and DPDP delete clears local state', async () => {
  const emptyEnv = { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' };
  assert.equal(isSupabaseConfigured(emptyEnv), false);
  assert.equal(await getSupabaseClient({ env: emptyEnv }), null);
  assert.equal(await getCurrentSession({ env: emptyEnv }), null);
  assert.deepEqual(await fetchCloudItineraries({ env: emptyEnv }), []);
  assert.deepEqual(
    await upsertCloudItinerary({ title: 'Guest Trip', templeIds: ['ttd'], input: { startDate: '2027-01-20', days: 2 } }, { env: emptyEnv }),
    { synced: false, reason: 'guest_mode' }
  );
  assert.deepEqual(await deleteAllCloudUserData({ env: emptyEnv }), { deleted: false, reason: 'guest_mode' });

  let state = loadAppState();
  state = saveTripRecord(state, {
    orderedTemples: [{ id: 'ttd', shortName: 'Tirupati (TTD)' }],
    input: { days: 2, startDate: '2027-01-20', originId: 'hyderabad', totalPilgrims: 2 },
    budgetAnalysis: { recommended: { grandTotalInr: 12000 } },
    routeAnalysis: { totalDistanceKm: 1100 }
  });
  state = appendLocalAuditLog(state, 'itinerary_saved', { note: '2345 6789 0123' });
  assert.equal(state.savedTrips.length, 1);
  assert.match(state.localAuditLogs[0].metadata_json.note, /\[REDACTED_AADHAAR\]/);

  const cleared = clearAllLocalData();
  assert.equal(cleared.savedTrips.length, 0);
  assert.equal(cleared.localAuditLogs.length, 0);
});

test('Input sanitizer, URL guard, throttle, and inactivity timer work accurately', async () => {
  const xss = sanitizeText('<script>alert(1)</script><b>Tirupati</b> javascript:alert(2) onclick=evil()');
  assert.equal(xss.includes('<script>'), false);
  assert.equal(xss.includes('<b>'), false);
  assert.equal(xss.toLowerCase().includes('javascript:'), false);
  assert.match(xss, /Tirupati/);

  assert.equal(sanitizeUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(sanitizeUrl('https://ttdevasthanams.ap.gov.in/'), 'https://ttdevasthanams.ap.gov.in/');

  const th = createThrottle(80);
  assert.equal(th.run(() => 'first').throttled, false);
  assert.equal(th.run(() => 'second').throttled, true);

  let warned = false;
  let timedOut = false;
  const timer = createInactivityTimer({
    timeoutMs: 90,
    warningBeforeMs: 45,
    target: null,
    onWarning: () => { warned = true; },
    onTimeout: () => { timedOut = true; }
  });
  timer.start();
  assert.equal(timer.isActive(), true);
  await new Promise((r) => setTimeout(r, 130));
  assert.equal(warned, true);
  assert.equal(timedOut, true);
  assert.equal(timer.isActive(), false);
});

test('Supabase SQL migration enables strict RLS policies for both tables and headers files exist', async () => {
  const sql = await fs.readFile(path.join(ROOT_DIR, 'supabase/schema.sql'), 'utf8');
  assert.match(sql, /create table if not exists public\.saved_itineraries/i);
  assert.match(sql, /create table if not exists public\.security_audit_logs/i);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /for select/i);
  assert.match(sql, /for insert/i);
  assert.match(sql, /for update/i);
  assert.match(sql, /for delete/i);
  assert.match(sql, /auth\.uid\(\)\s*=\s*user_id/i);

  const cfHeaders = await fs.readFile(path.join(ROOT_DIR, 'public/_headers'), 'utf8');
  assert.match(cfHeaders, /X-Frame-Options:\s*DENY/i);
  assert.match(cfHeaders, /X-Content-Type-Options:\s*nosniff/i);
  assert.match(cfHeaders, /Referrer-Policy:\s*strict-origin-when-cross-origin/i);
  assert.match(cfHeaders, /Content-Security-Policy:/i);

  const vercelJson = JSON.parse(await fs.readFile(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
  const hdrKeys = vercelJson.headers[0].headers.map((h) => h.key);
  assert.ok(hdrKeys.includes('X-Frame-Options'));
  assert.ok(hdrKeys.includes('X-Content-Type-Options'));
  assert.ok(hdrKeys.includes('Referrer-Policy'));
  assert.ok(hdrKeys.includes('Content-Security-Policy'));
});
