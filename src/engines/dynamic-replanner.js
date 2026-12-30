import { TEMPLES, TEMPLE_MAP } from '../data/temples.js';
import { optimizeTripBudget } from './budget-optimizer.js';

export const DISRUPTION_SCENARIOS = [
  { id: 'transit_delay_4h', label: 'Train / Flight Delayed (+4 Hours)' },
  { id: 'missed_slot', label: 'Missed Morning Darshan Slot' },
  { id: 'senior_fatigue', label: 'Senior Fatigue / Medical Rest Needed' },
  { id: 'weather_road_block', label: 'Ghat / Mountain Route Weather Block' },
  { id: 'budget_cut_20', label: 'Unexpected Expense (-20% Remaining Budget)' }
];

export function replanTripOnDisruption(currentPlan, scenarioId) {
  if (!currentPlan || !currentPlan.orderedTemples?.length) {
    return {
      scenarioId,
      summary: 'Generate an itinerary first to test dynamic disruption recovery.',
      adjustments: [],
      revisedTotalInr: 0,
      budgetDeltaInr: 0,
      revisedDays: []
    };
  }

  const baseTotal = currentPlan.budgetAnalysis?.recommended?.grandTotalInr || 0;
  const daysCopy = JSON.parse(JSON.stringify(currentPlan.dayWiseItinerary || []));
  const adjustments = [];
  let revisedTotalInr = baseTotal;

  if (scenarioId === 'transit_delay_4h') {
    adjustments.push('Shifted Day 1 arrival & temple reporting slot by +4 hours to absorb transport lag.');
    if (daysCopy[0]) {
      daysCopy[0].morning = 'In Transit (+4h delay buffer) — check in at stay first; keep original IDs accessible.';
      daysCopy[0].evening = `Rescheduled Darshan / Evening Aarti window at ${currentPlan.orderedTemples[0].shortName} (avoids midday closure rush).`;
    }
    if (currentPlan.orderedTemples.some((t) => t.id === 'srisailam')) {
      adjustments.push('Nallamala Ghat night gate closes 09:00 PM — overnight halt moved to Hyderabad/Markapur before morning ghat ascent.');
    }
    revisedTotalInr += 1200; // extra buffer meal / transfer flexibility
  } else if (scenarioId === 'missed_slot') {
    const firstTemple = currentPlan.orderedTemples[0];
    adjustments.push(`Missed morning slot at ${firstTemple.shortName}: switched to Evening Free / Slotted Sarva Darshan or Day 2 morning buffer.`);
    adjustments.push('Tip: Official TTD/Shirdi/Kashi Help Desks do not transfer expired paid slots—re-book only via official portal.');
    if (daysCopy[0]) {
      daysCopy[0].morning = `Slot missed — report at ${firstTemple.shortName} Official Enquiry Counter for next open walk-in / afternoon window.`;
      daysCopy[0].afternoon = 'Rest at Bhakta Niwas / Annadanam & queue for 04:00 PM reopening.';
    }
    revisedTotalInr += firstTemple.darshanOptions[0]?.priceInr ? firstTemple.darshanOptions[0].priceInr * currentPlan.input.totalPilgrims : 0;
  } else if (scenarioId === 'senior_fatigue') {
    const demanding = currentPlan.orderedTemples.filter((t) => t.accessibility.seniorScore === 'Demanding');
    if (demanding.length > 0) {
      adjustments.push(
        `Replaced steep/trek climb requirements at ${demanding.map((t) => t.shortName).join(', ')} with official Assistive Transport (Battery Car / Winch / Helicopter / Doli).`
      );
      revisedTotalInr += 2400 * Math.max(1, currentPlan.input.seniors || 1);
    } else {
      adjustments.push('Inserted mandatory 4-hour afternoon medical rest pause & booked wheelchair/battery escort at Priority Gate.');
      revisedTotalInr += 800;
    }
    daysCopy.forEach((d, idx) => {
      d.afternoon = 'Protected Senior Rest & Hydration Block (12:30 PM – 04:00 PM at accommodation near gate).';
      if (idx === daysCopy.length - 1) {
        d.evening = 'Gentle evening pradakshina & early dinner near stay.';
      }
    });
  } else if (scenarioId === 'weather_road_block') {
    const primary = currentPlan.orderedTemples[0];
    const nearbyFlatAlt = TEMPLES.find(
      (t) =>
        t.id !== primary.id &&
        t.region === primary.region &&
        t.accessibility.terrain === 'Flat'
    ) || TEMPLES.find((t) => t.id === 'yadadri');
    adjustments.push(`Ghat/mountain road blocked toward ${primary.shortName}: rerouting Day 1 to sheltered flat-access alternative (${nearbyFlatAlt.shortName}, ${nearbyFlatAlt.city}).`);
    adjustments.push('Hold flexible cancellation on hill lodges until district weather clearance.');
    if (daysCopy[0]) {
      daysCopy[0].morning = `Rerouted safely to ${nearbyFlatAlt.shortName} (${nearbyFlatAlt.city}) while route clears.`;
      daysCopy[0].evening = `Monitor official portal (${primary.bookingPortalUrl}) for weather resumption update.`;
    }
    revisedTotalInr += 1500;
  } else if (scenarioId === 'budget_cut_20') {
    const tighterTarget = Math.round(currentPlan.input.budgetInr * 0.8);
    const reopt = optimizeTripBudget({
      templeIds: currentPlan.orderedTemples.map((t) => t.id),
      originId: currentPlan.input.originId,
      days: currentPlan.input.days,
      adults: currentPlan.input.adults,
      seniors: currentPlan.input.seniors,
      children: currentPlan.input.children,
      targetBudgetInr: tighterTarget
    });
    const economyPlan = reopt.comparisons.find((c) => c.tier === 'economy');
    revisedTotalInr = economyPlan?.grandTotalInr || Math.round(baseTotal * 0.82);
    adjustments.push(`Reduced target ceiling to ₹${tighterTarget.toLocaleString('en-IN')}.`);
    adjustments.push('Switched stay to Devasthanam Bhakta Niwas/Cottages, travel to Sleeper Rail/Express Bus, and meals to Temple Annadanam.');
    if (daysCopy[0]) {
      daysCopy[0].stay = `${currentPlan.orderedTemples[0].accommodation.devasthanam.name} (Economy Tier)`;
    }
  }

  return {
    scenarioId,
    scenarioLabel: DISRUPTION_SCENARIOS.find((s) => s.id === scenarioId)?.label || scenarioId,
    summary: adjustments[0],
    adjustments,
    revisedTotalInr,
    budgetDeltaInr: revisedTotalInr - baseTotal,
    revisedDays: daysCopy
  };
}
