import { TEMPLE_MAP, ORIGIN_CITIES } from '../data/temples.js';

const HILL_OR_MOUNTAIN_TEMPLES = new Set(['kedarnath', 'vaishnodevi', 'sabarimala', 'srisailam', 'tirumala', 'ttd', 'simhachalam']);

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateRoadKm(nodeA, nodeB) {
  if (nodeA.id === nodeB.id) return 0;
  const straight = haversineKm(nodeA.lat, nodeA.lng, nodeB.lat, nodeB.lng);
  const hillFactor = HILL_OR_MOUNTAIN_TEMPLES.has(nodeA.id) || HILL_OR_MOUNTAIN_TEMPLES.has(nodeB.id) ? 1.44 : 1.26;
  return Math.max(8, Math.round(straight * hillFactor));
}

export function estimateLegTravel(distanceKm, mode = 'standard', groupSize = 4) {
  if (distanceKm === 0) return { hours: 0, costInr: 0, modeLabel: 'On site' };
  // Realistic Indian pilgrimage transport economics
  if (distanceKm > 750 && mode === 'comfort') {
    const hours = Number((distanceKm / 650 + 2.2).toFixed(1));
    const costInr = Math.round(groupSize * (3800 + distanceKm * 1.45));
    return { hours, costInr, modeLabel: 'Flight + Airport Cab' };
  }
  if (mode === 'budget') {
    const avgKmph = distanceKm > 180 ? 48 : 36;
    const hours = Number((distanceKm / avgKmph).toFixed(1));
    const perPerson = Math.max(90, Math.round(distanceKm * 1.15));
    return { hours, costInr: perPerson * groupSize, modeLabel: distanceKm > 160 ? 'Sleeper Rail / RTC Bus' : 'State Express Bus' };
  }
  if (mode === 'comfort') {
    const avgKmph = distanceKm > 250 ? 60 : 50;
    const hours = Number((distanceKm / avgKmph).toFixed(1));
    const costInr = Math.max(900, Math.round(distanceKm * 18 + 600)); // AC Innova / Ertiga per trip leg
    return { hours, costInr, modeLabel: 'Private AC SUV (7-seater)' };
  }
  // Balanced Standard
  const avgKmph = distanceKm > 250 ? 54 : 44;
  const hours = Number((distanceKm / avgKmph).toFixed(1));
  const costInr =
    distanceKm > 320
      ? Math.round(groupSize * distanceKm * 2.1) // 3AC rail + local cab
      : Math.max(650, Math.round(distanceKm * 13.5)); // Sedan / shared cab
  return { hours, costInr, modeLabel: distanceKm > 320 ? '3-AC Rail + Local Transfer' : 'AC Sedan / Shared Cab' };
}

// Held-Karp exact TSP DP from fixed origin (idx 0) visiting nodes 1..N-1 (no mandatory return unless requested)
function solveExactTsp(nodes, distMatrix, returnToOrigin = false) {
  const n = nodes.length;
  if (n <= 2) return nodes.map((_, i) => i);

  const count = n - 1; // temples 1..n-1
  const fullMask = (1 << count) - 1;
  const dp = Array.from({ length: 1 << count }, () => new Float64Array(n).fill(Infinity));
  const parent = Array.from({ length: 1 << count }, () => new Int16Array(n).fill(-1));

  for (let i = 0; i < count; i++) {
    const bit = 1 << i;
    dp[bit][i + 1] = distMatrix[0][i + 1];
    parent[bit][i + 1] = 0;
  }

  for (let mask = 1; mask <= fullMask; mask++) {
    for (let u = 1; u < n; u++) {
      if (!(mask & (1 << (u - 1)))) continue;
      const curCost = dp[mask][u];
      if (!Number.isFinite(curCost)) continue;
      for (let v = 1; v < n; v++) {
        if (mask & (1 << (v - 1))) continue;
        const nextMask = mask | (1 << (v - 1));
        const nextCost = curCost + distMatrix[u][v];
        if (nextCost < dp[nextMask][v]) {
          dp[nextMask][v] = nextCost;
          parent[nextMask][v] = u;
        }
      }
    }
  }

  let bestLast = 1;
  let bestCost = Infinity;
  for (let u = 1; u < n; u++) {
    const total = dp[fullMask][u] + (returnToOrigin ? distMatrix[u][0] : 0);
    if (total < bestCost) {
      bestCost = total;
      bestLast = u;
    }
  }

  const order = [];
  let mask = fullMask;
  let curr = bestLast;
  while (curr > 0) {
    order.push(curr);
    const prev = parent[mask][curr];
    mask ^= 1 << (curr - 1);
    curr = prev;
  }
  order.reverse();
  return [0, ...order];
}

// Nearest Neighbor + 2-opt fallback for > 9 temples
function solveHeuristicTsp(nodes, distMatrix, returnToOrigin = false) {
  const n = nodes.length;
  const visited = new Array(n).fill(false);
  const path = [0];
  visited[0] = true;
  while (path.length < n) {
    const last = path[path.length - 1];
    let best = -1;
    let bestD = Infinity;
    for (let i = 1; i < n; i++) {
      if (!visited[i] && distMatrix[last][i] < bestD) {
        bestD = distMatrix[last][i];
        best = i;
      }
    }
    visited[best] = true;
    path.push(best);
  }
  const routeCost = (p) => {
    let sum = 0;
    for (let i = 0; i < p.length - 1; i++) sum += distMatrix[p[i]][p[i + 1]];
    if (returnToOrigin) sum += distMatrix[p[p.length - 1]][0];
    return sum;
  };
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const candidate = [...path.slice(0, i), ...path.slice(i, j + 1).reverse(), ...path.slice(j + 1)];
        if (routeCost(candidate) < routeCost(path)) {
          path.splice(0, n, ...candidate);
          improved = true;
        }
      }
    }
  }
  return path;
}

export function optimizeTempleRoute({
  originId = 'hyderabad',
  templeIds = [],
  mode = 'standard',
  groupSize = 4,
  returnToOrigin = true,
  travelMonth = new Date().getMonth() + 1
}) {
  const origin = ORIGIN_CITIES.find((c) => c.id === originId) || ORIGIN_CITIES[0];
  const uniqueIds = [...new Set(templeIds)].filter((id) => Boolean(TEMPLE_MAP[id]));
  const selectedTemples = uniqueIds.map((id) => TEMPLE_MAP[id]);

  if (selectedTemples.length === 0) {
    return {
      origin,
      orderedTemples: [],
      legs: [],
      totalDistanceKm: 0,
      naiveDistanceKm: 0,
      distanceSavedKm: 0,
      totalHours: 0,
      totalTransitCostInr: 0,
      warnings: ['Select at least one temple to compute an optimized route.']
    };
  }

  const nodes = [origin, ...selectedTemples];
  const n = nodes.length;
  const distMatrix = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => estimateRoadKm(nodes[i], nodes[j]))
  );

  // Naive order cost
  let naiveDistanceKm = 0;
  for (let i = 0; i < n - 1; i++) naiveDistanceKm += distMatrix[i][i + 1];
  if (returnToOrigin) naiveDistanceKm += distMatrix[n - 1][0];

  const bestIndices = n <= 10 ? solveExactTsp(nodes, distMatrix, returnToOrigin) : solveHeuristicTsp(nodes, distMatrix, returnToOrigin);
  const fullIndices = returnToOrigin ? [...bestIndices, 0] : bestIndices;

  const legs = [];
  let totalDistanceKm = 0;
  let totalHours = 0;
  let totalTransitCostInr = 0;

  for (let k = 0; k < fullIndices.length - 1; k++) {
    const fromNode = nodes[fullIndices[k]];
    const toNode = nodes[fullIndices[k + 1]];
    const distanceKm = distMatrix[fullIndices[k]][fullIndices[k + 1]];
    const travel = estimateLegTravel(distanceKm, mode, groupSize);
    totalDistanceKm += distanceKm;
    totalHours = Number((totalHours + travel.hours).toFixed(1));
    totalTransitCostInr += travel.costInr;
    legs.push({
      step: k + 1,
      from: fromNode.shortName || fromNode.name,
      to: toNode.shortName || toNode.name,
      fromId: fromNode.id,
      toId: toNode.id,
      fromLat: fromNode.lat,
      fromLng: fromNode.lng,
      toLat: toNode.lat,
      toLng: toNode.lng,
      distanceKm,
      hours: travel.hours,
      costInr: travel.costInr,
      modeLabel: travel.modeLabel
    });
  }

  const orderedTemples = bestIndices.slice(1).map((idx) => nodes[idx]);
  const warnings = [];
  for (const t of orderedTemples) {
    if (!t.openMonths.includes(travelMonth)) {
      warnings.push(
        `${t.shortName} may be closed or on restricted schedule in month #${travelMonth}. Check official portal before booking travel.`
      );
    }
  }

  return {
    origin,
    algorithm: n <= 10 ? 'Exact Held-Karp TSP DP (Road-Weighted Haversine)' : 'Nearest-Neighbor + 2-Opt TSP Heuristic',
    orderedTemples,
    legs,
    totalDistanceKm,
    naiveDistanceKm,
    distanceSavedKm: Math.max(0, naiveDistanceKm - totalDistanceKm),
    totalHours,
    totalTransitCostInr,
    warnings
  };
}
