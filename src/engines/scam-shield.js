import { TEMPLES } from '../data/temples.js';

const OFFICIAL_DOMAIN_RECORDS = [];
for (const t of TEMPLES) {
  for (const d of t.officialDomains) {
    OFFICIAL_DOMAIN_RECORDS.push({
      domain: d.toLowerCase(),
      templeId: t.id,
      templeName: t.shortName,
      bookingPortalUrl: t.bookingPortalUrl
    });
  }
}

const URL_SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'rb.gy', 'shorturl.at', 'cutt.ly']);
const SUSPICIOUS_TOKENS = ['vip', 'confirmed', 'guaranteed', 'instant', 'agent', 'broker', 'tour', 'travel', 'package', 'balajidarshan', 'ttdseva', 'helibooking', 'bhasmaaarti'];
const TEMPLE_BRAND_TOKENS = ['tirupati', 'tirumala', 'ttd', 'sabarimala', 'vaishno', 'kashi', 'vishwanath', 'shirdi', 'saibaba', 'kedarnath', 'mahakal', 'somnath', 'puri', 'jagannath', 'srisailam', 'yadadri', 'kanakadurga', 'hrce'];

function normalizeUrlInput(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function matchesDomain(host, allowDomain) {
  return host === allowDomain || host.endsWith(`.${allowDomain}`);
}

export function verifyBookingLink(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return {
      status: 'empty',
      riskLevel: 'Neutral',
      headline: 'Paste a temple booking URL or domain to verify',
      reasons: ['Enter any link from SMS, WhatsApp, or search results before entering pilgrim IDs or paying.'],
      matchedTemple: null,
      officialRedirectUrl: ''
    };
  }

  let parsed;
  try {
    parsed = new URL(normalizeUrlInput(trimmed));
  } catch {
    return {
      status: 'invalid',
      riskLevel: 'High Risk',
      headline: 'Malformed URL — Do Not Open or Pay',
      reasons: ['The link could not be parsed as a valid web address.'],
      matchedTemple: null,
      officialRedirectUrl: ''
    };
  }

  const host = parsed.hostname.toLowerCase();
  const reasons = [];

  // Exact or subdomain official match
  const exactMatch = OFFICIAL_DOMAIN_RECORDS.find((rec) => matchesDomain(host, rec.domain));
  if (exactMatch) {
    const isHttps = parsed.protocol === 'https:';
    if (!isHttps) {
      reasons.push('The domain is official, but uses unencrypted HTTP—always switch to HTTPS.');
    } else {
      reasons.push(`Verified against PilgrimMate official domain registry (${exactMatch.domain}).`);
    }
    reasons.push('Official temple portals use payment gateways directly inside the trust domain and never ask for UPI transfers to personal mobile numbers.');
    return {
      status: 'verified',
      riskLevel: isHttps ? 'Verified Official' : 'Caution',
      headline: `${exactMatch.templeName} Official Portal`,
      hostname: host,
      reasons,
      matchedTemple: exactMatch.templeName,
      officialRedirectUrl: exactMatch.bookingPortalUrl
    };
  }

  // Detect intended official temple if spoofed
  const fullLower = `${host}${parsed.pathname}`.toLowerCase();
  const hintedBrand = TEMPLE_BRAND_TOKENS.find((tok) => fullLower.includes(tok));
  let suggestedOfficial = null;
  if (hintedBrand) {
    suggestedOfficial =
      OFFICIAL_DOMAIN_RECORDS.find((r) => r.templeId.includes(hintedBrand) || r.domain.includes(hintedBrand) || r.templeName.toLowerCase().includes(hintedBrand)) ||
      (hintedBrand === 'tirupati' || hintedBrand === 'tirumala' || hintedBrand === 'ttd'
        ? OFFICIAL_DOMAIN_RECORDS.find((r) => r.templeId === 'ttd')
        : hintedBrand === 'mahakal'
          ? OFFICIAL_DOMAIN_RECORDS.find((r) => r.templeId === 'ujjain_mahakal')
          : hintedBrand === 'puri' || hintedBrand === 'jagannath'
            ? OFFICIAL_DOMAIN_RECORDS.find((r) => r.templeId === 'puri_jagannath')
            : null);
  }

  // High-risk fraud heuristics
  let riskScore = 0;
  if (host.startsWith('xn--') || host.includes('.xn--')) {
    riskScore += 45;
    reasons.push('Punycode/homograph domain detected (possible lookalike characters spoofing a legitimate website).');
  }
  if (URL_SHORTENERS.has(host)) {
    riskScore += 40;
    reasons.push('URL shortener hides the true destination—legitimate Indian temple trusts do not sell tickets through bit.ly/tinyurl links.');
  }
  if (parsed.protocol !== 'https:') {
    riskScore += 20;
    reasons.push('Connection is not HTTPS.');
  }
  const hitSuspicious = SUSPICIOUS_TOKENS.filter((tok) => fullLower.includes(tok));
  if (hitSuspicious.length > 0) {
    riskScore += 35;
    reasons.push(`Contains high-risk reseller/impersonation keyword(s): ${hitSuspicious.join(', ')}.`);
  }
  if (hintedBrand && !host.endsWith('.gov.in') && !host.endsWith('.org') && !host.endsWith('.org.in')) {
    riskScore += 30;
    reasons.push(`Uses shrine brand keyword "${hintedBrand}" on an unofficial commercial domain (${host}).`);
  }
  if (hintedBrand && (host.endsWith('.com') || host.endsWith('.co.in') || host.endsWith('.xyz') || host.endsWith('.shop') || host.endsWith('.info'))) {
    riskScore += 25;
    reasons.push('Commercial TLD (.com/.co.in/.xyz/.shop) claiming temple booking—most official Indian shrine trusts operate on .gov.in or verified trust .org/.org.in domains.');
  }

  if (reasons.length === 0) {
    reasons.push(`"${host}" is NOT in PilgrimMate's verified official Indian shrine trust registry.`);
    reasons.push('If this claims to sell Darshan, Helicopter, or Trust Room tickets, verify directly from the official portal below.');
  }

  const isHighRisk = riskScore >= 35 || Boolean(hintedBrand);
  return {
    status: isHighRisk ? 'high_risk' : 'unverified',
    riskLevel: isHighRisk ? 'High Risk' : 'Unverified',
    headline: isHighRisk ? 'Warning: Likely Unofficial Reseller or Lookalike Site' : 'Unverified Third-Party Domain',
    hostname: host,
    reasons,
    matchedTemple: suggestedOfficial?.templeName || null,
    officialRedirectUrl: suggestedOfficial?.bookingPortalUrl || ''
  };
}

export function buildBookingReadinessItems(templeIds = []) {
  return templeIds
    .map((id) => TEMPLES.find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => {
      const primary = t.darshanOptions[0];
      return {
        templeId: t.id,
        templeName: t.shortName,
        officialDomain: t.officialDomains[0],
        bookingPortalUrl: t.bookingPortalUrl,
        passName: primary?.name || 'Darshan Pass',
        advanceWindowDays: primary?.advanceWindowDays || 0,
        idRequired: primary?.idRequired || 'Original Government Photo ID',
        extensionSupported: t.extensionSupported,
        manualStatus: 'Not Started' // User updates manually
      };
    });
}
