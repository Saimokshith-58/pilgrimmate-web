// Guest-friendly local persistence with optional Traveler Profile, local activity log & full DPDP data wipe

import { sanitizeText, stripOrBlockSensitiveIds } from '../security/guards.js';

const STORAGE_KEY = 'pilgrimmate_web_state_v1';

const DEFAULT_STATE = {
  profile: {
    mode: 'guest', // 'guest' | 'profile'
    name: '',
    homeCityId: 'hyderabad',
    language: 'en',
    colorScheme: 'light', // 'light' | 'dark'
    lastLoginAt: ''
  },
  savedTrips: [],
  manualBookingStatuses: {}, // { [templeId]: 'Not Started' | 'Prepared' | 'Booked' | 'Confirmed' }
  checklistTicks: {}, // { [key]: boolean }
  localAuditLogs: [] // rolling stripped local device activity shown in Security & Privacy modal
};

function getStorageAdapter() {
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage;
    }
  } catch {
    // fallback in restricted contexts
  }
  return null;
}

let memoryFallback = JSON.parse(JSON.stringify(DEFAULT_STATE));

export function loadAppState() {
  const store = getStorageAdapter();
  if (!store) return JSON.parse(JSON.stringify(memoryFallback));
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    return {
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      savedTrips: Array.isArray(parsed.savedTrips) ? parsed.savedTrips : [],
      manualBookingStatuses: parsed.manualBookingStatuses || {},
      checklistTicks: parsed.checklistTicks || {},
      localAuditLogs: Array.isArray(parsed.localAuditLogs) ? parsed.localAuditLogs.slice(0, 20) : []
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

export function saveAppState(nextState) {
  memoryFallback = JSON.parse(JSON.stringify(nextState));
  const store = getStorageAdapter();
  if (store) {
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // ignore quota errors safely
    }
  }
  return nextState;
}

export function saveTripRecord(state, plan, customTitle = '') {
  const templeNames = plan.orderedTemples.map((t) => t.shortName).join(' → ');
  const id = `trip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const record = {
    id,
    title: sanitizeText(customTitle, 180) || `${templeNames} (${plan.input.days}d)`,
    createdAt: new Date().toISOString(),
    input: plan.input,
    totalInr: plan.budgetAnalysis.recommended.grandTotalInr,
    totalDistanceKm: plan.routeAnalysis.totalDistanceKm,
    templeIds: plan.orderedTemples.map((t) => t.id)
  };
  const updated = {
    ...state,
    savedTrips: [record, ...state.savedTrips].slice(0, 25)
  };
  return saveAppState(updated);
}

export function deleteTripRecord(state, tripId) {
  return saveAppState({
    ...state,
    savedTrips: state.savedTrips.filter((t) => t.id !== tripId)
  });
}

export function updateProfileInfo(state, patch) {
  const safePatch = { ...patch };
  if (typeof safePatch.name === 'string') {
    safePatch.name = sanitizeText(safePatch.name, 80);
  }
  return saveAppState({
    ...state,
    profile: { ...state.profile, ...safePatch }
  });
}

export function setManualBookingStatus(state, templeId, status) {
  return saveAppState({
    ...state,
    manualBookingStatuses: { ...state.manualBookingStatuses, [templeId]: status }
  });
}

export function appendLocalAuditLog(state, eventType, metadata = {}) {
  const entry = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    event_type: sanitizeText(eventType, 80),
    metadata_json: stripOrBlockSensitiveIds(metadata || {}, { mode: 'strip' }),
    created_at: new Date().toISOString()
  };
  const nextLogs = [entry, ...(Array.isArray(state.localAuditLogs) ? state.localAuditLogs : [])].slice(0, 20);
  return saveAppState({ ...state, localAuditLogs: nextLogs });
}

export function clearAllLocalData() {
  memoryFallback = JSON.parse(JSON.stringify(DEFAULT_STATE));
  const store = getStorageAdapter();
  if (store) {
    try {
      store.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

export function exportStateBackupJson(state) {
  const cleanState = stripOrBlockSensitiveIds(state, { mode: 'strip' });
  return JSON.stringify({ app: 'PilgrimMate Web', version: '1.3.0', exportedAt: new Date().toISOString(), data: cleanState }, null, 2);
}

export function importStateBackupJson(rawText) {
  const parsed = JSON.parse(rawText);
  const payload = parsed?.data || parsed;
  if (!payload || !Array.isArray(payload.savedTrips)) {
    throw new Error('Invalid PilgrimMate backup JSON file.');
  }
  return saveAppState({
    profile: { ...DEFAULT_STATE.profile, ...(payload.profile || {}) },
    savedTrips: payload.savedTrips,
    manualBookingStatuses: payload.manualBookingStatuses || {},
    checklistTicks: payload.checklistTicks || {},
    localAuditLogs: Array.isArray(payload.localAuditLogs) ? payload.localAuditLogs.slice(0, 20) : []
  });
}
