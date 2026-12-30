import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLES } from '../../src/data/temples.js';
import { predictCrowdForDate, recommendBestDates } from '../../src/engines/crowd-predictor.js';
import { optimizeTempleRoute } from '../../src/engines/route-optimizer.js';
import { optimizeTripBudget } from '../../src/engines/budget-optimizer.js';
import { evaluateAccessibilityPlan } from '../../src/engines/accessibility-planner.js';
import { queryTempleRulesRag, generatePreVisitChecklist } from '../../src/engines/rules-rag.js';
import { verifyBookingLink } from '../../src/engines/scam-shield.js';
import { replanTripOnDisruption } from '../../src/engines/dynamic-replanner.js';
import { parseNaturalPilgrimagePrompt, generateCompletePilgrimagePlan } from '../../src/engines/ai-planner.js';
import { buildSpokenItinerarySummary } from '../../src/engines/voice-i18n.js';

test('Dataset has 18 curated Indian temples with verified domains, coordinates, and rules', () => {
  assert.equal(TEMPLES.length, 18);
  for (const t of TEMPLES) {
    assert.ok(t.id && t.name && t.shortName);
    assert.ok(typeof t.lat === 'number' && typeof t.lng === 'number');
    assert.ok(Array.isArray(t.officialDomains) && t.officialDomains.length > 0);
    assert.ok(t.rules.dressCode && t.accessibility.medicalFacilities);
  }
});

test('Crowd predictor scores Vaikunta Ekadashi / Makar Sankranti higher than calm midweek and guards seasonal closure', () => {
  const ttd = TEMPLES.find((t) => t.id === 'ttd');
  const ekadashi = predictCrowdForDate(ttd, '2027-01-09');
  const calmMidweek = predictCrowdForDate(ttd, '2027-02-10'); // Wednesday off-peak
  assert.ok(ekadashi.score > calmMidweek.score, `Expected ${ekadashi.score} > ${calmMidweek.score}`);
  assert.equal(ekadashi.level, 'High');

  const rec = recommendBestDates(ttd, '2027-01-09', 2, 10);
  assert.ok(rec.alternatives.length > 0);
  assert.ok(rec.alternatives[0].score <= ekadashi.score);

  const kedar = TEMPLES.find((t) => t.id === 'kedarnath');
  const winterKedar = predictCrowdForDate(kedar, '2027-01-15');
  assert.equal(winterKedar.isClosedSeason, true);
});

test('Route optimizer solves exact TSP cleanly without exceeding naive distance', () => {
  // Intentionally scrambled pan-India list
  const scrambled = ['kedarnath', 'hrce_madurai', 'srisailam', 'kashi'];
  const res = optimizeTempleRoute({
    originId: 'hyderabad',
    templeIds: scrambled,
    mode: 'standard',
    groupSize: 4,
    returnToOrigin: true,
    travelMonth: 1 // Kedarnath closed in Jan
  });
  assert.equal(res.orderedTemples.length, 4);
  assert.ok(res.totalDistanceKm <= res.naiveDistanceKm);
  assert.ok(res.distanceSavedKm >= 0);
  assert.ok(res.warnings.some((w) => w.includes('Kedarnath')));
});

test('Budget optimizer allocates across all categories and emits savings suggestions when budget is tight', () => {
  const tight = optimizeTripBudget({
    templeIds: ['ttd', 'srisailam'],
    originId: 'hyderabad',
    days: 5,
    adults: 5,
    seniors: 1,
    children: 0,
    targetBudgetInr: 12000
  });
  assert.equal(tight.comparisons.length, 3);
  for (const c of tight.comparisons) {
    const sum =
      c.breakdown.ticketsInr +
      c.breakdown.accommodationInr +
      c.breakdown.transportInr +
      c.breakdown.foodInr +
      c.breakdown.contingencyInr;
    assert.equal(c.grandTotalInr, sum);
  }
  assert.equal(tight.withinBudget, false);
  assert.ok(tight.suggestions.length >= 2);
});

test('Accessibility planner surfaces warnings for demanding mountain climbs and calculates walking totals', () => {
  const acc = evaluateAccessibilityPlan({
    templeIds: ['ttd', 'sabarimala'],
    seniors: 2,
    wheelchairNeeded: true,
    children: 1
  });
  assert.equal(acc.needsCare, true);
  assert.ok(acc.alerts.length >= 1);
  assert.ok(acc.totalWalkingKm > 5);
});

test('Rules RAG assistant answers dress/mobile/multilingual queries and builds tailored checklists', () => {
  const res = queryTempleRulesRag('What is the dress code and mobile phone rule at Tirupati?');
  assert.equal(res.templeId, 'ttd');
  assert.match(res.answer, /Dhoti|Saree/i);
  assert.match(res.answer, /mobile phones/i);

  const teluguRes = queryTempleRulesRag('తిరుపతి డ్రెస్ కోడ్');
  assert.equal(teluguRes.templeId, 'ttd');

  const checklist = generatePreVisitChecklist({ templeIds: ['ttd', 'hrce_rameswaram'], seniors: 1, children: 1 });
  assert.ok(checklist.some((i) => i.category === 'Senior & Mobility'));
  assert.ok(checklist.some((i) => i.category === 'Sacred Baths'));
});

test('Scam Shield approves official shrine portals and flags lookalikes / URL shorteners', () => {
  const okTtd = verifyBookingLink('https://ttdevasthanams.ap.gov.in/');
  assert.equal(okTtd.status, 'verified');
  assert.equal(okTtd.riskLevel, 'Verified Official');

  const fakeTtd = verifyBookingLink('https://ttd-vip-confirm-booking.com/darshan');
  assert.equal(fakeTtd.status, 'high_risk');
  assert.equal(fakeTtd.riskLevel, 'High Risk');
  assert.equal(fakeTtd.officialRedirectUrl, 'https://ttdevasthanams.ap.gov.in/');

  const shortLink = verifyBookingLink('https://bit.ly/kedarnath-heli-vip');
  assert.equal(shortLink.status, 'high_risk');
});

test('AI planner parses natural prompts, generates 7 categories, replans disruptions, and builds EN/TE/HI speech', () => {
  const parsed = parseNaturalPilgrimagePrompt(
    "I'm planning a Tirupati and Srisailam trip from Hyderabad. Five members, 4 days, budget ₹30,000, morning darshan with 2 senior citizens."
  );
  assert.deepEqual(parsed.templeIds, ['ttd', 'srisailam']);
  assert.equal(parsed.originId, 'hyderabad');
  assert.equal(parsed.days, 4);
  assert.equal(parsed.budgetInr, 30000);
  assert.equal(parsed.seniors, 2);

  const plan = generateCompletePilgrimagePlan(parsed);
  assert.equal(plan.dayWiseItinerary.length, 4);
  assert.ok(plan.sevenCategories.transport.includes('km'));

  const delayed = replanTripOnDisruption(plan, 'transit_delay_4h');
  assert.ok(delayed.adjustments.length >= 1);
  assert.ok(delayed.revisedTotalInr >= plan.budgetAnalysis.recommended.grandTotalInr);

  assert.match(buildSpokenItinerarySummary(plan, 'en'), /pilgrimage covering/);
  assert.match(buildSpokenItinerarySummary(plan, 'te'), /రోజుల/);
  assert.match(buildSpokenItinerarySummary(plan, 'hi'), /तीर्थ यात्रा/);
});

test('Temple themes and 3D scene blueprints cover all 18 temples cleanly', async () => {
  const { resolveTempleTheme } = await import('../../src/ui/theme-engine.js');
  const { build3DScenePrimitives } = await import('../../src/ui/temple-3d-map.js');

  for (const t of TEMPLES) {
    const theme = resolveTempleTheme(t.id);
    assert.ok(theme.bg.startsWith('#') && theme.terracotta.startsWith('#'));
    const scene = build3DScenePrimitives(t);
    assert.ok(scene.faces.length > 10, `Expected 3D faces for ${t.id}`);
    assert.ok(scene.blueprint.landmarks.length >= 4, `Expected landmarks for ${t.id}`);
  }

  assert.notEqual(resolveTempleTheme('ttd').bg, resolveTempleTheme('kedarnath').bg);
  assert.notEqual(resolveTempleTheme('ttd').terracotta, resolveTempleTheme('sabarimala').terracotta);
});
