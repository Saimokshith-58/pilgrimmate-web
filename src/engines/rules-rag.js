import { TEMPLES, TEMPLE_MAP } from '../data/temples.js';

const SYNONYMS = {
  dress: ['dress', 'attire', 'clothes', 'clothing', 'wear', 'dhoti', 'saree', 'salwar', 'jeans', 'shorts', 'sola', 'డ్రెస్', 'దుస్తులు', 'वस्त्र', 'कपड़े'],
  electronics: ['phone', 'mobile', 'camera', 'smartwatch', 'locker', 'cloakroom', 'bag', 'luggage', 'electronics', 'footwear', 'shoes', 'chappal', 'మొబైల్', 'ఫోన్', 'मोबाइल', 'फ़ोन', 'लॉकर'],
  accessibility: ['senior', 'elderly', 'wheelchair', 'walk', 'walking', 'steps', 'lift', 'elevator', 'battery', 'winch', 'ropeway', 'helicopter', 'doli', 'medical', 'rest', 'వృద్ధులు', 'వీల్', 'बुजुर्ग', 'व्हीलचेयर'],
  eligibility: ['open', 'hours', 'timing', 'timings', 'time', 'closed', 'season', 'break', 'slot', 'bhasma', 'aarti', 'virtual', 'rfid', 'id', 'aadhaar', 'passport', 'children', 'baby', 'समయం', 'సమయం', 'समय', 'आधार'],
  scam: ['official', 'portal', 'website', 'link', 'scam', 'fake', 'agent', 'heli', 'booking', 'room', 'accommodation', 'hotel', 'cottage', 'నకిలీ', 'असली', 'वेबसाइट']
};

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function expandTokens(tokens) {
  const expanded = new Set(tokens);
  for (const [topic, list] of Object.entries(SYNONYMS)) {
    if (tokens.some((t) => list.includes(t))) {
      list.forEach((syn) => expanded.add(syn));
      expanded.add(topic);
    }
  }
  return expanded;
}

export function buildVerifiedCorpus() {
  const docs = [];
  for (const t of TEMPLES) {
    docs.push({
      id: `${t.id}_dress`,
      templeId: t.id,
      templeName: t.shortName,
      topic: 'dress',
      title: `${t.shortName} — Dress Code & Attire`,
      content: t.rules.dressCode,
      source: t.officialUrl
    });
    docs.push({
      id: `${t.id}_electronics`,
      templeId: t.id,
      templeName: t.shortName,
      topic: 'electronics',
      title: `${t.shortName} — Mobile, Footwear & Luggage Rules`,
      content: `${t.rules.electronicsAndMobile} ${t.rules.footwearAndLuggage} Restricted: ${t.rules.restrictedItems}`,
      source: t.officialUrl
    });
    docs.push({
      id: `${t.id}_access`,
      templeId: t.id,
      templeName: t.shortName,
      topic: 'accessibility',
      title: `${t.shortName} — Senior Citizen & Wheelchair Access`,
      content: `Walk: ${(t.accessibility.walkingMeters / 1000).toFixed(2)} km (~${t.accessibility.approxSteps} steps, ${t.accessibility.terrain}). Options: ${t.accessibility.assistiveOptions.join('; ')}. Medical: ${t.accessibility.medicalFacilities}. ${t.accessibility.seniorRecommendation}`,
      source: t.officialUrl
    });
    docs.push({
      id: `${t.id}_timings`,
      templeId: t.id,
      templeName: t.shortName,
      topic: 'eligibility',
      title: `${t.shortName} — Timings, Darshan Passes & Eligibility`,
      content: `Hours: ${t.openHours.display}. ${t.rules.eligibilityNotes} Passes: ${t.darshanOptions.map((d) => `${d.name} (₹${d.priceInr}, ID: ${d.idRequired})`).join(' | ')}`,
      source: t.bookingPortalUrl
    });
    for (const fq of t.faqCorpus || []) {
      docs.push({
        id: fq.id,
        templeId: t.id,
        templeName: t.shortName,
        topic: fq.topic,
        title: fq.title,
        content: fq.content,
        source: t.bookingPortalUrl
      });
    }
  }
  return docs;
}

const CORPUS = buildVerifiedCorpus();

export function queryTempleRulesRag(question, preferredTempleId = '') {
  const rawTokens = tokenize(question);
  const querySet = expandTokens(rawTokens);

  // Detect temple mention inside question
  let detectedTempleId = preferredTempleId;
  const qLower = String(question || '').toLowerCase();
  for (const t of TEMPLES) {
    if (
      qLower.includes(t.id) ||
      qLower.includes(t.shortName.toLowerCase()) ||
      qLower.includes(t.city.toLowerCase().split(' ')[0]) ||
      (t.id === 'ttd' && (qLower.includes('tirupati') || qLower.includes('tirumala') || qLower.includes('తిరుపతి') || qLower.includes('तिरुपति'))) ||
      (t.id === 'kashi' && (qLower.includes('varanasi') || qLower.includes('kashi') || qLower.includes('काशी') || qLower.includes('కాశీ'))) ||
      (t.id === 'shirdi' && (qLower.includes('shirdi') || qLower.includes('sai') || qLower.includes('షిర్డీ') || qLower.includes('शिर्डी')))
    ) {
      detectedTempleId = t.id;
      break;
    }
  }

  const scored = CORPUS.map((doc) => {
    const docText = `${doc.templeName} ${doc.title} ${doc.content} ${doc.topic}`.toLowerCase();
    let score = 0;
    if (detectedTempleId && doc.templeId === detectedTempleId) score += 16;
    for (const tok of querySet) {
      if (docText.includes(tok)) {
        score += tok.length > 4 ? 4 : 2.5;
      }
      if (doc.topic === tok) score += 5;
    }
    return { doc, score };
  })
    .filter((item) => item.score > (detectedTempleId ? 14 : 3))
    .sort((a, b) => b.score - a.score);

  const topDocs = scored.slice(0, 3).map((s) => s.doc);
  if (topDocs.length === 0) {
    const fallbackTemple = TEMPLE_MAP[detectedTempleId || 'ttd'] || TEMPLES[0];
    const fallbackDocs = CORPUS.filter((d) => d.templeId === fallbackTemple.id).slice(0, 2);
    return {
      templeId: fallbackTemple.id,
      templeName: fallbackTemple.shortName,
      answer: `${fallbackTemple.shortName}: ${fallbackTemple.rules.dressCode} ${fallbackTemple.rules.electronicsAndMobile} Official portal: ${fallbackTemple.bookingPortalUrl}`,
      passages: fallbackDocs
    };
  }

  const lead = topDocs[0];
  const answer = topDocs.map((d) => `${d.title}: ${d.content}`).join('\n\n');
  return {
    templeId: lead.templeId,
    templeName: lead.templeName,
    answer,
    passages: topDocs
  };
}

export function generatePreVisitChecklist({ templeIds = ['ttd'], seniors = 0, wheelchairNeeded = false, children = 0 }) {
  const temples = templeIds.map((id) => TEMPLE_MAP[id]).filter(Boolean);
  const items = [
    { category: 'Identity & Passes', text: 'Original Government Photo ID (same Aadhaar/Passport entered during online booking) for every pilgrim.' },
    { category: 'Identity & Passes', text: 'Printed + offline PDF copy of darshan slot pass & accommodation receipt (mobile signals drop in queue halls).' }
  ];

  const hasTraditionalDressReq = temples.some((t) => /mandatory traditional/i.test(t.rules.dressCode));
  if (hasTraditionalDressReq) {
    items.push({ category: 'Attire', text: 'Pack traditional Indian wear (Dhoti/Kurta or Saree/Salwar-Dupatta)—enforced strictly at Sanctum / Special queues.' });
  }
  items.push({ category: 'Electronics & Lockers', text: 'Carry a small drawstring cloth pouch for footwear and keep phones/leather belts ready to leave at official temple cloakrooms.' });

  if (seniors > 0 || wheelchairNeeded) {
    items.push({ category: 'Senior & Mobility', text: 'Carry age-proof (65+) for Senior queues, daily prescription medicines, knee supports, and confirm battery shuttle / wheelchair gate on arrival.' });
  }
  if (children > 0) {
    items.push({ category: 'Children', text: 'Carry birth certificate / school ID proof for under-12 free entry checks, plus dry snacks and extra spare clothes.' });
  }
  if (temples.some((t) => t.id === 'kedarnath' || t.id === 'vaishnodevi')) {
    items.push({ category: 'Mountain Weather', text: 'Pack layered thermal woolens, poncho/raincoat, high-grip walking shoes, and mandatory Char Dham / RFID registration QR.' });
  }
  if (temples.some((t) => t.id === 'hrce_rameswaram')) {
    items.push({ category: 'Sacred Baths', text: 'Pack dry change of clothes and a towel—Sanctum entry prohibits dripping wet clothing after the 22 Theerthams.' });
  }
  return items;
}
