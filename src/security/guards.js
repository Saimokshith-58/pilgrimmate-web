// Input Sanitization, Zero-Server Government ID Guard & Client-Side Rate Limiting

const FORBIDDEN_KEY_PATTERN = /^(aadhaar|aadhar|aadhaar_?no|aadhar_?no|aadhaar_?number|uidai|passport|passport_?no|passport_?number|pan|pan_?no|pan_?number|id_?number|gov_?id|government_?id|ssn|otp|cvv|card_?number|password)$/i;

// Aadhaar: 12 digits starting 2–9, optionally separated by single space or hyphen (e.g. 2345 6789 0123)
const AADHAAR_REGEX = /\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/g;
// PAN: 5 uppercase letters + 4 digits + 1 uppercase letter (e.g. ABCDE1234F)
const PAN_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/g;
// Indian Passport: 1 uppercase letter + 7 digits (optionally space after first 2 digits), case-sensitive uppercase
const PASSPORT_REGEX = /\b[A-PR-WY][1-9]\d[\s-]?\d{4}[1-9]\b/g;
// Explicit keyword + numeric ID hint (catches e.g. "aadhaar: 123456789012" even if starting with 1)
const EXPLICIT_GOV_ID_REGEX = /\b(?:aadhaar|aadhar|uidai|passport|pan\s*card)\s*[:#-]?\s*[A-Z0-9][\sA-Z0-9-]{6,15}\b/gi;

export function sanitizeText(value, maxLen = 500) {
  if (value == null) return '';
  let str = String(value);
  // Strip ASCII control characters except standard space/tab/newline
  str = str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  // Remove HTML tags and dangerous inline handlers/script pseudo-protocols
  str = str.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  str = str.replace(/<[^>]+>/g, '');
  str = str.replace(/javascript\s*:/gi, '');
  str = str.replace(/on[a-z]+\s*=/gi, '');
  str = str.trim();
  return maxLen > 0 && str.length > maxLen ? str.slice(0, maxLen) : str;
}

export function sanitizeUrl(rawUrl, { allowRelative = true } = {}) {
  const cleaned = String(rawUrl ?? '').trim();
  if (!cleaned) return '#';
  if (allowRelative && (cleaned.startsWith('#') || cleaned.startsWith('./') || cleaned.startsWith('../') || cleaned.startsWith('/'))) {
    if (cleaned.startsWith('//')) return '#';
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '#';
  } catch {
    return '#';
  }
}

function scanStringForSensitiveIds(text, path) {
  const hits = [];
  if (typeof text !== 'string' || !text) return hits;

  if (AADHAAR_REGEX.test(text)) hits.push({ type: 'aadhaar', path });
  AADHAAR_REGEX.lastIndex = 0;

  if (PAN_REGEX.test(text)) hits.push({ type: 'pan', path });
  PAN_REGEX.lastIndex = 0;

  if (PASSPORT_REGEX.test(text)) hits.push({ type: 'passport', path });
  PASSPORT_REGEX.lastIndex = 0;

  if (EXPLICIT_GOV_ID_REGEX.test(text)) hits.push({ type: 'explicit_gov_id', path });
  EXPLICIT_GOV_ID_REGEX.lastIndex = 0;

  return hits;
}

function redactStringIds(text) {
  return String(text)
    .replace(AADHAAR_REGEX, '[REDACTED_AADHAAR]')
    .replace(PAN_REGEX, '[REDACTED_PAN]')
    .replace(PASSPORT_REGEX, '[REDACTED_PASSPORT]')
    .replace(EXPLICIT_GOV_ID_REGEX, '[REDACTED_GOV_ID]');
}

/**
 * Recursively detects Aadhaar, PAN, Passport patterns and forbidden government ID field keys.
 */
export function detectSensitiveGovernmentIds(input, path = 'root', seen = new WeakSet()) {
  const findings = [];
  if (input == null) return findings;
  if (typeof input === 'string') {
    return scanStringForSensitiveIds(input, path);
  }
  if (typeof input !== 'object') return findings;
  if (seen.has(input)) return findings;
  seen.add(input);

  if (Array.isArray(input)) {
    input.forEach((item, idx) => {
      findings.push(...detectSensitiveGovernmentIds(item, `${path}[${idx}]`, seen));
    });
    return findings;
  }

  for (const [key, val] of Object.entries(input)) {
    const nextPath = `${path}.${key}`;
    if (FORBIDDEN_KEY_PATTERN.test(key)) {
      findings.push({ type: 'forbidden_key', key, path: nextPath });
    }
    findings.push(...detectSensitiveGovernmentIds(val, nextPath, seen));
  }
  return findings;
}

/**
 * Guards payloads before any cloud database write.
 * - mode: 'block' throws an Error (code: 'SENSITIVE_ID_BLOCKED') when any sensitive ID is found.
 * - mode: 'strip' returns a clean deep copy with forbidden keys removed and matched strings redacted.
 */
export function stripOrBlockSensitiveIds(payload, { mode = 'block' } = {}) {
  const findings = detectSensitiveGovernmentIds(payload);
  if (mode === 'block') {
    if (findings.length > 0) {
      const types = [...new Set(findings.map((f) => f.type))].join(', ');
      const err = new Error(`Blocked cloud write: sensitive government ID pattern detected (${types}). Government IDs must stay strictly local on your device.`);
      err.code = 'SENSITIVE_ID_BLOCKED';
      err.findings = findings;
      throw err;
    }
    return payload;
  }

  // mode === 'strip'
  const stripNode = (node) => {
    if (node == null) return node;
    if (typeof node === 'string') return redactStringIds(node);
    if (typeof node !== 'object') return node;
    if (Array.isArray(node)) return node.map(stripNode);
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (FORBIDDEN_KEY_PATTERN.test(k)) continue;
      out[k] = stripNode(v);
    }
    return out;
  };
  return stripNode(payload);
}

export function assertNoSensitiveIds(payload) {
  return stripOrBlockSensitiveIds(payload, { mode: 'block' });
}

/**
 * Client-side request throttle to prevent accidental double-clicks or spam on planner / transit actions.
 */
export function createThrottle(minIntervalMs = 500) {
  let lastRunAt = 0;
  return {
    remainingMs() {
      return Math.max(0, minIntervalMs - (Date.now() - lastRunAt));
    },
    canRun() {
      return Date.now() - lastRunAt >= minIntervalMs;
    },
    run(fn) {
      if (Date.now() - lastRunAt < minIntervalMs) {
        return { throttled: true, remainingMs: this.remainingMs() };
      }
      lastRunAt = Date.now();
      return { throttled: false, result: fn() };
    }
  };
}

export function createDebounce(fn, delayMs = 150) {
  let timer = null;
  return (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, delayMs);
  };
}
