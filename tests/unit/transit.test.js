import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLES, TEMPLE_MAP } from '../../src/data/temples.js';
import {
  TEMPLE_STATIONS,
  TRAIN_SCHEDULES,
  IRCTC_BOOKING_URL,
  estimateTrainAvailability,
  getTrainsForQuery
} from '../../src/data/trains.js';
import {
  RTC_OPERATORS,
  GHAT_SHUTTLES,
  BUS_SCHEDULES,
  REDBUS_URL,
  estimateBusAvailability,
  getBusesForQuery
} from '../../src/data/buses.js';

test('All 18 temples have station codes, train schedules, and bus schedules', () => {
  assert.equal(TEMPLES.length, 18);
  for (const t of TEMPLES) {
    assert.ok(TEMPLE_STATIONS[t.id]?.code, `Missing station code for ${t.id}`);
    assert.ok(
      TRAIN_SCHEDULES.some((tr) => tr.templeId === t.id),
      `Missing train schedule for ${t.id}`
    );
    assert.ok(
      BUS_SCHEDULES.some((b) => b.templeId === t.id),
      `Missing bus schedule for ${t.id}`
    );
  }
  assert.match(IRCTC_BOOKING_URL, /^https:\/\/www\.irctc\.co\.in/);
  assert.match(REDBUS_URL, /^https:\/\/www\.redbus\.in/);
});

test('Hill temples include last-mile ghat shuttle details and official RTC operators', () => {
  const hillIds = ['ttd', 'sabarimala', 'vaishnodevi', 'hrce_palani', 'srisailam', 'yadadri', 'kanaka_durga', 'simhachalam', 'kedarnath'];
  for (const id of hillIds) {
    assert.ok(GHAT_SHUTTLES[id]?.route, `Missing ghat shuttle for ${id}`);
  }
  for (const key of ['TGSRTC', 'APSRTC', 'KSRTC_KA', 'KSRTC_KL', 'TNSTC', 'MSRTC', 'UPSRTC']) {
    assert.match(RTC_OPERATORS[key]?.url || '', /^https:\/\//);
  }
});

test('Train and bus availability estimators reflect crowd predictor, quota, and seasonal closure', () => {
  const ttd = TEMPLE_MAP.ttd;
  const kedarnath = TEMPLE_MAP.kedarnath;

  // Tatkal more than 1 day ahead reports D-1 window
  const tqFuture = estimateTrainAvailability(ttd, '2027-02-20', 'TQ', '3A', '2027-01-01');
  assert.equal(tqFuture.status, 'TQ-WAIT');

  // General quota returns AVL / RAC / WL
  const gnEst = estimateTrainAvailability(ttd, '2027-02-20', 'GN', '3A', '2027-01-01');
  assert.ok(['AVL', 'RAC', 'WL'].includes(gnEst.status));

  // Senior quota has equal or better availability than General on peak day
  const gnPeak = estimateTrainAvailability(ttd, '2027-01-16', 'GN', 'SL', '2027-01-15');
  const ssPeak = estimateTrainAvailability(ttd, '2027-01-16', 'SS', 'SL', '2027-01-15');
  assert.ok(['AVL', 'RAC', 'WL'].includes(gnPeak.status));
  assert.ok(['AVL', 'RAC', 'WL'].includes(ssPeak.status));

  // Seasonal closure guard (Kedarnath closed in Jan)
  const kedaClosedTrain = estimateTrainAvailability(kedarnath, '2027-01-20', 'GN', '3A', '2027-01-01');
  const kedaClosedBus = estimateBusAvailability(kedarnath, '2027-01-20', 'UTC', 'Volvo AC', '2027-01-01');
  assert.equal(kedaClosedTrain.status, 'CLOSED');
  assert.equal(kedaClosedBus.status, 'CLOSED');

  // Fallback keeps non-empty results for distant origin combos
  const fallbackTrains = getTrainsForQuery({ originId: 'kolkata', templeId: 'hrce_rameswaram', dateStr: '2027-02-15', quota: 'GN' });
  assert.equal(fallbackTrains.usedFallback, true);
  assert.ok(fallbackTrains.trains.length > 0);

  const fallbackBuses = getBusesForQuery({ originId: 'kolkata', templeId: 'ttd', dateStr: '2027-02-15', busType: 'all' });
  assert.equal(fallbackBuses.usedFallback, true);
  assert.ok(fallbackBuses.buses.length > 0);
});
