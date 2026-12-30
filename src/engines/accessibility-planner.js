import { TEMPLE_MAP } from '../data/temples.js';

export function evaluateAccessibilityPlan({
  templeIds = ['ttd'],
  seniors = 0,
  wheelchairNeeded = false,
  children = 0,
  pace = 'gentle'
}) {
  const temples = templeIds.map((id) => TEMPLE_MAP[id]).filter(Boolean);
  const needsCare = seniors > 0 || wheelchairNeeded || children > 0 || pace === 'gentle';

  let totalWalkingMeters = 0;
  let totalSteps = 0;
  const templeAssessments = [];
  const alerts = [];

  for (const t of temples) {
    const acc = t.accessibility;
    totalWalkingMeters += acc.walkingMeters;
    totalSteps += acc.approxSteps;

    let readiness = 'Smooth';
    if (acc.seniorScore === 'Demanding' && (seniors > 0 || wheelchairNeeded)) {
      readiness = wheelchairNeeded && !acc.wheelchairAccessible ? 'Not Wheelchair-Ready Without Assist' : 'Requires Assistive Transport';
      alerts.push(
        `${t.shortName} involves ${acc.terrain} (${(acc.walkingMeters / 1000).toFixed(1)} km, ~${acc.approxSteps} steps). Recommended: ${acc.assistiveOptions[0]}.`
      );
    } else if (acc.seniorScore === 'Moderate') {
      readiness = 'Manageable with Pre-Booked Assist';
    }

    templeAssessments.push({
      templeId: t.id,
      templeName: t.shortName,
      seniorScore: acc.seniorScore,
      readiness,
      wheelchairAccessible: acc.wheelchairAccessible,
      walkingMeters: acc.walkingMeters,
      approxSteps: acc.approxSteps,
      terrain: acc.terrain,
      assistiveOptions: acc.assistiveOptions,
      medicalFacilities: acc.medicalFacilities,
      restStops: acc.restStops,
      seniorRecommendation: acc.seniorRecommendation
    });
  }

  const dailyRestSchedule = needsCare
    ? [
        '06:00 AM – 09:30 AM: Early calm morning darshan when temperatures and queue density are lowest.',
        '12:30 PM – 04:00 PM: Mandatory midday rest & hydration break (aligns with temple afternoon closures).',
        'Carry prescription medicines, knee sleeves, electrolyte sachets, and original Senior ID (65+).'
      ]
    : [
        'Morning darshan window preferred; carry drinking water and keep 90-minute buffer between legs.'
      ];

  return {
    needsCare,
    pace: needsCare ? 'Gentle Senior-Friendly Pace' : 'Standard Pilgrimage Pace',
    totalWalkingKm: Number((totalWalkingMeters / 1000).toFixed(1)),
    totalSteps,
    maxDailyStretchAdvice: wheelchairNeeded ? 'Keep walking stretches under 500 m; pre-request temple wheelchair desk.' : 'Schedule rest pauses every 45 minutes.',
    templeAssessments,
    alerts,
    dailyRestSchedule
  };
}
