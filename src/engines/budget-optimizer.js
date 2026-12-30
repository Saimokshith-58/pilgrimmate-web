import { TEMPLE_MAP } from '../data/temples.js';
import { optimizeTempleRoute } from './route-optimizer.js';

function pickDarshanTier(temple, tier) {
  const sorted = [...temple.darshanOptions].sort((a, b) => a.priceInr - b.priceInr);
  if (tier === 'economy') return sorted[0];
  if (tier === 'comfort') return sorted[sorted.length - 1];
  // balanced: prefer paid special/quick pass if <= 300, else lowest
  return sorted.find((d) => d.priceInr > 0 && d.priceInr <= 350) || sorted[0];
}

function estimateRoomNightsCost(temple, tier, roomsNeeded, nightsPerTemple) {
  const stay = temple.accommodation[tier === 'economy' ? 'devasthanam' : tier === 'balanced' ? 'budget' : 'comfort'];
  const avgRoom = Math.round((stay.minInr + stay.maxInr) / 2);
  return {
    stayName: stay.name,
    nightlyRate: avgRoom,
    totalCost: avgRoom * roomsNeeded * nightsPerTemple
  };
}

export function buildBudgetConfiguration({
  templeIds = ['ttd'],
  originId = 'hyderabad',
  days = 3,
  adults = 4,
  seniors = 1,
  children = 0,
  tier = 'balanced'
}) {
  const temples = templeIds.map((id) => TEMPLE_MAP[id]).filter(Boolean);
  const totalPilgrims = Math.max(1, adults + seniors + children);
  const ticketPayingPilgrims = Math.max(1, adults + seniors); // children under 12 often free
  const roomsNeeded = Math.max(1, Math.ceil(totalPilgrims / 3));
  const nights = Math.max(0, days - 1);

  const route = optimizeTempleRoute({
    originId,
    templeIds,
    mode: tier === 'economy' ? 'budget' : tier === 'comfort' ? 'comfort' : 'standard',
    groupSize: totalPilgrims,
    returnToOrigin: true
  });

  // 1. Darshan ticket expenses
  let ticketsInr = 0;
  const ticketBreakdown = [];
  for (const t of temples) {
    const chosen = pickDarshanTier(t, tier);
    const cost = chosen.priceInr * ticketPayingPilgrims;
    ticketsInr += cost;
    ticketBreakdown.push({
      templeId: t.id,
      templeName: t.shortName,
      darshanName: chosen.name,
      unitPriceInr: chosen.priceInr,
      totalInr: cost,
      bookingPortalUrl: t.bookingPortalUrl
    });
  }

  // 2. Accommodation allocation proportional across nights
  let accommodationInr = 0;
  const stayOptions = [];
  if (nights > 0 && temples.length > 0) {
    const baseNightsEach = Math.floor(nights / temples.length);
    const extra = nights % temples.length;
    temples.forEach((t, idx) => {
      const tNights = baseNightsEach + (idx < extra ? 1 : 0);
      if (tNights > 0) {
        const stay = estimateRoomNightsCost(t, tier, roomsNeeded, tNights);
        accommodationInr += stay.totalCost;
        stayOptions.push({ templeName: t.shortName, stayName: stay.stayName, nights: tNights, costInr: stay.totalCost });
      }
    });
  }

  // 3. Transport allocation
  const localCabBuffer = temples.length * 450 * roomsNeeded;
  const transportInr = route.totalTransitCostInr + localCabBuffer;

  // 4. Food & Prasadam (Annadanam lowers budget tier meals)
  const avgMeal = temples.length
    ? temples.reduce((s, t) => s + t.avgMealPerPersonPerDayInr, 0) / temples.length
    : 250;
  const tierMealFactor = tier === 'economy' ? 0.72 : tier === 'comfort' ? 1.55 : 1.05;
  const foodInr = Math.round(avgMeal * tierMealFactor * totalPilgrims * days);

  // 5. Buffer / Prasadam / Lockers
  const subtotal = ticketsInr + accommodationInr + transportInr + foodInr;
  const contingencyInr = Math.round(subtotal * 0.08);
  const grandTotalInr = subtotal + contingencyInr;

  return {
    tier,
    label: tier === 'economy' ? 'Economy Dharma Yatra' : tier === 'balanced' ? 'Balanced Family Plan' : 'Senior-Comfort Plan',
    totalPilgrims,
    roomsNeeded,
    nights,
    breakdown: {
      ticketsInr,
      accommodationInr,
      transportInr,
      foodInr,
      contingencyInr
    },
    grandTotalInr,
    perPersonInr: Math.round(grandTotalInr / totalPilgrims),
    ticketBreakdown,
    stayOptions,
    routeSummary: route
  };
}

export function optimizeTripBudget({
  templeIds = ['ttd'],
  originId = 'hyderabad',
  days = 3,
  adults = 4,
  seniors = 1,
  children = 0,
  targetBudgetInr = 25000
}) {
  const economy = buildBudgetConfiguration({ templeIds, originId, days, adults, seniors, children, tier: 'economy' });
  const balanced = buildBudgetConfiguration({ templeIds, originId, days, adults, seniors, children, tier: 'balanced' });
  const comfort = buildBudgetConfiguration({ templeIds, originId, days, adults, seniors, children, tier: 'comfort' });

  const configs = [economy, balanced, comfort];
  // Select the highest-comfort config within target budget (with 5% tolerance), else economy
  let recommended = economy;
  if (comfort.grandTotalInr <= targetBudgetInr * 1.03) {
    recommended = comfort;
  } else if (balanced.grandTotalInr <= targetBudgetInr * 1.05) {
    recommended = balanced;
  }

  const withinBudget = recommended.grandTotalInr <= targetBudgetInr;
  const shortfallInr = Math.max(0, recommended.grandTotalInr - targetBudgetInr);
  const surplusInr = Math.max(0, targetBudgetInr - recommended.grandTotalInr);

  const suggestions = [];
  if (!withinBudget) {
    const staySavings = Math.max(0, balanced.breakdown.accommodationInr - economy.breakdown.accommodationInr);
    const transitSavings = Math.max(0, balanced.breakdown.transportInr - economy.breakdown.transportInr);
    const ticketSavings = Math.max(0, balanced.breakdown.ticketsInr - economy.breakdown.ticketsInr);

    if (staySavings > 500) {
      suggestions.push(`Book official Devasthanam Cottages / Bhakta Niwas instead of private hotels to save ~₹${staySavings.toLocaleString('en-IN')}.`);
    }
    if (transitSavings > 800) {
      suggestions.push(`Use Sleeper / State Express RTC rail-bus instead of private AC cabs to save ~₹${transitSavings.toLocaleString('en-IN')}.`);
    }
    if (ticketSavings > 0) {
      suggestions.push(`Switch to Free Slotted Sarva Darshan / General Queue (saves ~₹${ticketSavings.toLocaleString('en-IN')} in tickets).`);
    }
    if (days > 2 && shortfallInr > 3000) {
      suggestions.push(`Trimming the trip by 1 night or cutting 1 distant temple drops stay & transit costs significantly.`);
    }
  } else {
    suggestions.push(`Fits within your ₹${targetBudgetInr.toLocaleString('en-IN')} budget with a ₹${surplusInr.toLocaleString('en-IN')} comfort cushion.`);
    if (seniors > 0 && recommended.tier === 'economy') {
      suggestions.push('Consider allocating part of your surplus to priority Senior Citizen queue / battery shuttles.');
    }
  }

  return {
    targetBudgetInr,
    withinBudget,
    shortfallInr,
    surplusInr,
    recommendedTier: recommended.tier,
    recommended,
    comparisons: configs,
    suggestions
  };
}
