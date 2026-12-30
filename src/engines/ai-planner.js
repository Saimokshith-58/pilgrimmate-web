import { TEMPLES, TEMPLE_MAP, ORIGIN_CITIES } from '../data/temples.js';
import { recommendBestDates } from './crowd-predictor.js';
import { optimizeTempleRoute } from './route-optimizer.js';
import { optimizeTripBudget } from './budget-optimizer.js';
import { evaluateAccessibilityPlan } from './accessibility-planner.js';
import { buildBookingReadinessItems } from './scam-shield.js';
import { generatePreVisitChecklist } from './rules-rag.js';

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10
};

export function parseNaturalPilgrimagePrompt(promptText) {
  const lower = String(promptText || '').toLowerCase();

  // Detect temples mentioned
  const matchedIds = [];
  for (const t of TEMPLES) {
    const cityKey = t.city.toLowerCase().split(/[\s/,(]+/)[0];
    if (
      lower.includes(t.id) ||
      lower.includes(t.shortName.toLowerCase()) ||
      (cityKey.length > 3 && lower.includes(cityKey)) ||
      (t.id === 'ttd' && (lower.includes('tirupati') || lower.includes('tirumala') || lower.includes('balaji'))) ||
      (t.id === 'kashi' && (lower.includes('varanasi') || lower.includes('banaras'))) ||
      (t.id === 'ujjain_mahakal' && lower.includes('ujjain')) ||
      (t.id === 'puri_jagannath' && lower.includes('puri'))
    ) {
      matchedIds.push(t.id);
    }
  }
  if (matchedIds.length === 0) matchedIds.push('ttd');

  // Detect origin city ("from <city>")
  let originId = 'hyderabad';
  for (const c of ORIGIN_CITIES) {
    const key = c.id.toLowerCase();
    if (lower.includes(`from ${key}`) || (key === 'bengaluru' && lower.includes('from bangalore')) || (key === 'delhi' && lower.includes('from delhi'))) {
      originId = c.id;
      break;
    }
  }

  // Extract budget in INR
  let budgetInr = 25000;
  const budgetMatch =
    lower.match(/(?:\bbudget\s*(?:of|is|:)?\s*(?:₹|rs\.?|inr)?\s*|(?:₹|\brs\.?|\binr)\s*)(\d[\d,]*)\s*(k)?\b/i) ||
    lower.match(/\b(\d[\d,]*)\s*(k)?\s*(?:budget|rupees|inr|rs)\b/i);
  if (budgetMatch) {
    let val = Number(budgetMatch[1].replace(/,/g, ''));
    if (budgetMatch[2]) val *= 1000;
    if (val >= 1000) budgetInr = val;
  }

  // Extract days
  let days = 3;
  const daysNum = lower.match(/(\d+|one|two|three|four|five|six|seven)\s*days?/i);
  if (daysNum) {
    const raw = daysNum[1].toLowerCase();
    days = Number(raw) || NUMBER_WORDS[raw] || 3;
  }

  // Extract members
  let members = 5;
  const memMatch = lower.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:members|people|persons|pilgrims|devotees|travelers)/i);
  if (memMatch) {
    const raw = memMatch[1].toLowerCase();
    members = Number(raw) || NUMBER_WORDS[raw] || 5;
  }

  // Detect seniors & wheelchair
  let seniors = 0;
  const seniorMatch = lower.match(/(\d+|one|two|three|four)\s*(?:senior|elderly|parents|grandparents)/i);
  if (seniorMatch) {
    seniors = Math.min(members, Number(seniorMatch[1]) || NUMBER_WORDS[seniorMatch[1].toLowerCase()] || 1);
  } else if (/\b(senior|elderly|parents|grandmother|grandfather)\b/i.test(lower)) {
    seniors = Math.min(members, 2);
  }
  const wheelchairNeeded = /\b(wheelchair|knee|mobility|unable to walk)\b/i.test(lower);
  const preferredSlot = /\bevening\b/i.test(lower) ? 'evening' : 'morning';

  return {
    templeIds: [...new Set(matchedIds)],
    originId,
    days: Math.max(1, Math.min(14, days)),
    adults: Math.max(1, members - seniors),
    seniors,
    children: 0,
    totalPilgrims: Math.max(1, members),
    budgetInr,
    preferredSlot,
    wheelchairNeeded
  };
}

export function generateCompletePilgrimagePlan({
  originId = 'hyderabad',
  templeIds = ['ttd'],
  startDate = '2027-01-20',
  days = 3,
  adults = 4,
  seniors = 1,
  children = 0,
  budgetInr = 25000,
  preferredSlot = 'morning',
  wheelchairNeeded = false,
  travelMode = 'standard'
}) {
  const validTempleIds = [...new Set(templeIds)].filter((id) => Boolean(TEMPLE_MAP[id]));
  const finalTempleIds = validTempleIds.length ? validTempleIds : ['ttd'];
  const totalPilgrims = Math.max(1, adults + seniors + children);
  const startMonth = Number(String(startDate).slice(5, 7)) || 1;

  const routeAnalysis = optimizeTempleRoute({
    originId,
    templeIds: finalTempleIds,
    mode: travelMode,
    groupSize: totalPilgrims,
    returnToOrigin: true,
    travelMonth: startMonth
  });

  const orderedTemples = routeAnalysis.orderedTemples;
  const budgetAnalysis = optimizeTripBudget({
    templeIds: orderedTemples.map((t) => t.id),
    originId,
    days,
    adults,
    seniors,
    children,
    targetBudgetInr: budgetInr
  });

  // Forecast crowd for each temple date in sequence
  const crowdForecasts = orderedTemples.map((temple, idx) => {
    const dt = new Date(`${startDate}T00:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() + Math.min(days - 1, idx));
    const tDate = dt.toISOString().slice(0, 10);
    return recommendBestDates(temple, tDate, 3, 10);
  });

  const accessibilityAnalysis = evaluateAccessibilityPlan({
    templeIds: orderedTemples.map((t) => t.id),
    seniors,
    wheelchairNeeded,
    children,
    pace: seniors > 0 || wheelchairNeeded ? 'gentle' : 'standard'
  });

  // Build 7-category structured summary + Day-wise Itinerary
  const stayKey = budgetAnalysis.recommendedTier === 'economy' ? 'devasthanam' : budgetAnalysis.recommendedTier === 'balanced' ? 'budget' : 'comfort';
  const dayWiseItinerary = [];
  for (let d = 1; d <= days; d++) {
    const temple = orderedTemples[Math.min(d - 1, orderedTemples.length - 1)];
    const forecast = crowdForecasts[Math.min(d - 1, crowdForecasts.length - 1)];
    const stayObj = temple.accommodation[stayKey];
    const darshanTicket = budgetAnalysis.recommended.ticketBreakdown.find((tb) => tb.templeId === temple.id);

    let morning = '';
    let afternoon = '';
    let evening = '';

    if (d === 1 && orderedTemples.length === 1 && days >= 2) {
      morning = `Depart ${routeAnalysis.origin.name} → reach ${temple.city} & check in at ${stayObj.name}.`;
      afternoon = 'Rest, collect printed ID proofs, deposit phones & footwear at official counters.';
      evening = preferredSlot === 'morning'
        ? `Visit outer shrines / evening Pushkarini & prepare for ${temple.shortName} early morning darshan.`
        : `Report for ${darshanTicket?.darshanName || 'Darshan'} evening slot at ${temple.shortName}.`;
    } else if (d <= orderedTemples.length || d < days) {
      const slotLabel = preferredSlot === 'morning' ? (temple.darshanOptions[0]?.slotWindows[0] || '06:00 AM – 09:00 AM') : '04:00 PM – 07:30 PM';
      morning =
        d <= orderedTemples.length || orderedTemples.length === 1
          ? `${temple.shortName}: ${darshanTicket?.darshanName} (${slotLabel}) — Predicted Crowd: ${forecast.selected.level} (~${forecast.selected.estWaitMins} min wait).`
          : `Unrushed morning darshan / heritage circuit visit around ${temple.city}.`;
      afternoon = seniors > 0 || wheelchairNeeded
        ? `Protected Senior Rest & Hydration break (use ${temple.accessibility.assistiveOptions[0] || 'wheelchair ramp'}).`
        : `Annadanam lunch & local temple tank / heritage complex visit.`;
      evening = d < orderedTemples.length
        ? `Transit toward ${orderedTemples[d].shortName} (${routeAnalysis.legs[d]?.distanceKm || 0} km).`
        : `Attend evening Aarti / deepotsavam & leisurely dinner near ${stayObj.name}.`;
    } else {
      morning = `Final morning darshan / Prasad purchase at ${temple.shortName} & checkout.`;
      afternoon = `Return travel to ${routeAnalysis.origin.name} (${routeAnalysis.legs[routeAnalysis.legs.length - 1]?.modeLabel || 'Rail / Road'}).`;
      evening = `Arrive home safely with yatra checklist marked complete.`;
    }

    dayWiseItinerary.push({
      day: d,
      primaryTempleId: temple.id,
      templeName: temple.shortName,
      stay: `${stayObj.name} (₹${stayObj.minInr}–₹${stayObj.maxInr}/night)`,
      crowdLevel: forecast.selected.level,
      morning,
      afternoon,
      evening
    });
  }

  return {
    input: {
      originId,
      originName: routeAnalysis.origin.name,
      templeIds: finalTempleIds,
      startDate,
      days,
      adults,
      seniors,
      children,
      totalPilgrims,
      budgetInr,
      preferredSlot,
      wheelchairNeeded,
      travelMode
    },
    orderedTemples,
    routeAnalysis,
    budgetAnalysis,
    crowdForecasts,
    accessibilityAnalysis,
    bookingChecklist: buildBookingReadinessItems(orderedTemples.map((t) => t.id)),
    preVisitChecklist: generatePreVisitChecklist({
      templeIds: orderedTemples.map((t) => t.id),
      seniors,
      wheelchairNeeded,
      children
    }),
    sevenCategories: {
      darshan: orderedTemples.map((t) => `${t.shortName}: ${t.darshanOptions[0]?.name} (${t.openHours.display})`),
      tickets: budgetAnalysis.recommended.ticketBreakdown,
      accommodation: budgetAnalysis.recommended.stayOptions,
      transport: `${routeAnalysis.legs[0]?.modeLabel || 'Standard'} — ${routeAnalysis.totalDistanceKm} km total (~${routeAnalysis.totalHours} hrs), est. ₹${budgetAnalysis.recommended.breakdown.transportInr.toLocaleString('en-IN')}`,
      food: `Est. ₹${budgetAnalysis.recommended.breakdown.foodInr.toLocaleString('en-IN')} across ${days} days for ${totalPilgrims} pilgrims (Temple Annadanam options noted)`,
      itineraryCount: dayWiseItinerary.length,
      budgetSummary: `Recommended ${budgetAnalysis.recommended.label}: ₹${budgetAnalysis.recommended.grandTotalInr.toLocaleString('en-IN')} (₹${budgetAnalysis.recommended.perPersonInr.toLocaleString('en-IN')}/person)`
    },
    dayWiseItinerary
  };
}
