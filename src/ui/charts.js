// Lightweight crisp inline SVG visualizations for Crowd Forecast and India Pilgrimage Route

export function renderCrowdForecastSvg(forecast) {
  if (!forecast || !forecast.series?.length) return '';
  const series = forecast.series;
  const w = 640;
  const h = 164;
  const padL = 24;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const barGap = 6;
  const barW = Math.max(14, Math.floor((chartW - barGap * (series.length - 1)) / series.length));

  const bars = series
    .map((pt, idx) => {
      const x = padL + idx * (barW + barGap);
      const val = pt.isClosedSeason ? 8 : pt.score;
      const bh = Math.max(8, Math.round((val / 100) * chartH));
      const y = padT + chartH - bh;
      const isSelected = pt.date === forecast.selected?.date;
      const fill = pt.isClosedSeason
        ? '#B8AFA5'
        : pt.level === 'High'
          ? '#B3261E'
          : pt.level === 'Medium'
            ? '#C27A1A'
            : '#1E6B4F';
      const dateLabel = pt.date.slice(8, 10);
      return `
        <g class="crowd-bar-group" data-date="${pt.date}" style="cursor:pointer">
          <title>${pt.date} (${pt.dayLabel}): ${pt.level} — ${pt.isClosedSeason ? 'Seasonal Closure' : `Score ${pt.score}/100 (~${pt.estWaitMins}m wait)`}</title>
          <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="4" fill="${fill}" opacity="${isSelected ? '1' : '0.82'}"
            stroke="${isSelected ? '#1E1814' : 'none'}" stroke-width="${isSelected ? '2' : '0'}" />
          <text x="${x + barW / 2}" y="${padT + chartH + 14}" text-anchor="middle" font-size="10" fill="${isSelected ? '#1E1814' : '#5D5248'}" font-weight="${isSelected ? '700' : '500'}">${dateLabel}</text>
          <text x="${x + barW / 2}" y="${padT + chartH + 26}" text-anchor="middle" font-size="9" fill="#7A6E63">${pt.dayLabel.slice(0, 2)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="crowd-svg-chart" role="img" aria-label="15-day darshan crowd forecast bar chart">
      <line x1="${padL}" y1="${padT + chartH}" x2="${w - padR}" y2="${padT + chartH}" stroke="rgba(30,24,20,0.16)" stroke-width="1"/>
      <line x1="${padL}" y1="${padT + Math.round(chartH * 0.3)}" x2="${w - padR}" y2="${padT + Math.round(chartH * 0.3)}" stroke="rgba(179,38,30,0.16)" stroke-dasharray="3 3"/>
      ${bars}
    </svg>
  `;
}

export function renderRouteMapSvg(routeResult) {
  if (!routeResult || !routeResult.orderedTemples?.length) {
    return '<div class="empty-route-svg">Select temples and optimize to preview coordinate route path.</div>';
  }

  const pts = [routeResult.origin, ...routeResult.orderedTemples];
  // Project lat/lng onto clean padded India bounding viewport
  const lats = pts.map((p) => p.lat);
  const lngs = pts.map((p) => p.lng);
  const minLat = Math.min(...lats) - 1.5;
  const maxLat = Math.max(...lats) + 1.5;
  const minLng = Math.min(...lngs) - 1.8;
  const maxLng = Math.max(...lngs) + 1.8;

  const w = 520;
  const h = 320;
  const pad = 42;
  const latSpan = Math.max(2, maxLat - minLat);
  const lngSpan = Math.max(2, maxLng - minLng);

  const project = (node) => ({
    x: pad + ((node.lng - minLng) / lngSpan) * (w - pad * 2),
    y: h - pad - ((node.lat - minLat) / latSpan) * (h - pad * 2)
  });

  const legLines = routeResult.legs
    .map((leg, i) => {
      const a = project({ lat: leg.fromLat, lng: leg.fromLng });
      const b = project({ lat: leg.toLat, lng: leg.toLng });
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 12;
      const isReturn = i === routeResult.legs.length - 1;
      return `
        <path d="M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}"
          fill="none" stroke="${isReturn ? '#9C6B19' : '#B84A24'}" stroke-width="${isReturn ? '1.8' : '2.6'}"
          stroke-dasharray="${isReturn ? '5 4' : 'none'}" />
        <text x="${mx.toFixed(1)}" y="${(my - 2).toFixed(1)}" text-anchor="middle" font-size="10" fill="#5D5248" font-weight="600">${leg.distanceKm} km</text>
      `;
    })
    .join('');

  const nodeMarkers = pts
    .map((node, idx) => {
      const p = project(node);
      const isOrigin = idx === 0;
      const label = node.shortName || node.name.split(',')[0];
      return `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isOrigin ? 11 : 10}" fill="${isOrigin ? '#1E1814' : '#B84A24'}" stroke="#FAF7F2" stroke-width="2.5"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#FAF7F2">${isOrigin ? 'S' : idx}</text>
          <rect x="${(p.x - 48).toFixed(1)}" y="${(p.y + 13).toFixed(1)}" width="96" height="17" rx="4" fill="#FFFFFF" fill-opacity="0.92" stroke="rgba(30,24,20,0.1)"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y + 24.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#1E1814">${label.slice(0, 16)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="route-svg-map" role="img" aria-label="Optimized multi-temple route diagram">
      <rect width="${w}" height="${h}" rx="12" fill="#F6F0E6" />
      ${legLines}
      ${nodeMarkers}
    </svg>
  `;
}
