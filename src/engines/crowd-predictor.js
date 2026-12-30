import { PILGRIMAGE_EVENTS, INDIAN_PUBLIC_HOLIDAYS } from '../data/calendar-holidays.js';

function parseIsoDate(dateStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(dateStr, offset) {
  const dt = parseIsoDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + offset);
  return toIsoDate(dt);
}

function monthName(m) {
  return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] || '';
}

export function predictCrowdForDate(temple, dateStr) {
  const dt = parseIsoDate(dateStr);
  const dow = dt.getUTCDay(); // 0=Sun..6=Sat
  const month = dt.getUTCMonth() + 1;
  const factors = [];

  // Seasonal opening guard (e.g., Kedarnath closed Dec–Apr; Sabarimala seasonal openings)
  const isOpenMonth = temple.openMonths.includes(month);
  if (!isOpenMonth) {
    const openLabels = temple.openMonths.map(monthName).join(', ');
    return {
      date: dateStr,
      dayLabel: dt.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }),
      level: temple.id === 'sabarimala' ? 'Monthly Puja / Check Board' : 'Seasonal Closure',
      score: temple.id === 'sabarimala' ? 35 : 0,
      estWaitMins: 0,
      isClosedSeason: temple.id !== 'sabarimala',
      limitedScheduleNote:
        temple.id === 'sabarimala'
          ? 'Open primarily Mandala-Makaravilakku (Nov–Jan), Vishu & first 5 days of Malayalam months—verify sabarimalaonline.org.'
          : `Closed in ${monthName(month)}. Open months: ${openLabels}.`,
      events: [],
      factors: [`Season check: outside main opening months (${openLabels})`]
    };
  }

  // Time-series / regression baseline
  let score = temple.baseCrowdIndex * 0.72;

  // Day-of-week component
  const isWeekend = dow === 0 || dow === 6;
  const isTemplePeakDay = temple.weeklyPeakDays.includes(dow);
  if (isTemplePeakDay && isWeekend) {
    score += 21;
    factors.push('Weekend + shrine peak day surge (+21)');
  } else if (isTemplePeakDay) {
    score += 17;
    factors.push(`Shrine auspicious weekday peak (+17)`);
  } else if (isWeekend) {
    score += 14;
    factors.push('Saturday/Sunday family rush (+14)');
  } else if (dow === 2 || dow === 3 || dow === 4) {
    score -= 9;
    factors.push('Mid-week calmer darshan window (-9)');
  }

  // Seasonal school holiday / winter pilgrimage sinusoid
  if (month === 5 || month === 12 || month === 1) {
    score += 7;
    factors.push('Peak school break / winter yatra season (+7)');
  } else if (month === 2 || month === 9) {
    score -= 5;
    factors.push('Moderate off-peak shoulder month (-5)');
  }

  // Public holiday + long weekend adjacency
  if (INDIAN_PUBLIC_HOLIDAYS.has(dateStr)) {
    score += 15;
    factors.push('Indian public holiday (+15)');
  } else if (
    (dow === 5 && INDIAN_PUBLIC_HOLIDAYS.has(addDays(dateStr, 1))) ||
    (dow === 1 && INDIAN_PUBLIC_HOLIDAYS.has(addDays(dateStr, -1))) ||
    (dow === 4 && INDIAN_PUBLIC_HOLIDAYS.has(addDays(dateStr, 1)))
  ) {
    score += 10;
    factors.push('Long-weekend travel bridge (+10)');
  }

  // Festival / Pilgrimage calendar surges
  const matchingEvents = PILGRIMAGE_EVENTS.filter((ev) => {
    if (dateStr < ev.start || dateStr > ev.end) return false;
    return ev.templeIds.length === 0 || ev.templeIds.includes(temple.id);
  });

  for (const ev of matchingEvents) {
    const boost = ev.templeIds.includes(temple.id) ? ev.crowdBoost : Math.round(ev.crowdBoost * 0.6);
    score += boost;
    factors.push(`${ev.name} (+${boost})`);
  }

  score = Math.max(12, Math.min(98, Math.round(score)));
  const level = score >= 70 ? 'High' : score >= 45 ? 'Medium' : 'Low';
  const baseWait = temple.darshanOptions[0]?.avgWaitMins || 60;
  const estWaitMins = Math.round(baseWait * (0.45 + (score / 100) * 1.15));

  if (factors.length === 0) {
    factors.push('Normal seasonal footfall baseline');
  }

  return {
    date: dateStr,
    dayLabel: dt.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }),
    level,
    score,
    estWaitMins,
    isClosedSeason: false,
    limitedScheduleNote: '',
    events: matchingEvents.map((e) => e.name),
    factors,
    recommendedWindow:
      level === 'High'
        ? 'Prefer early morning 05:30–07:30 AM slot or switch to a Low-crowd midweek date.'
        : level === 'Medium'
        ? 'Morning or post-4 PM slot keeps queue moves predictable.'
        : 'Smooth window across all darshan slots; ideal for senior citizens & families.'
  };
}

export function recommendBestDates(temple, centerDateStr, daysBefore = 4, daysAfter = 10) {
  const series = [];
  for (let offset = -daysBefore; offset <= daysAfter; offset++) {
    const d = addDays(centerDateStr, offset);
    series.push(predictCrowdForDate(temple, d));
  }
  const selected = series.find((s) => s.date === centerDateStr) || predictCrowdForDate(temple, centerDateStr);
  const alternatives = series
    .filter((s) => !s.isClosedSeason && s.date !== centerDateStr && s.date >= centerDateStr)
    .sort((a, b) => a.score - b.score || a.date.localeCompare(b.date))
    .slice(0, 4);

  return {
    templeId: temple.id,
    templeName: temple.shortName,
    selected,
    series,
    alternatives
  };
}
