// Lightweight crisp inline SVG visualizations for Crowd Forecast and India Pilgrimage Route
// Uses CSS custom properties so charts automatically adapt to Light Sandstone and Evening/Darshan Dark modes.

export function renderCrowdForecastSvg(forecast) {
  if (!forecast || !forecast.series?.length) return '';
  const series = forecast.series;
  const w = 640;
  const h = 172;
  const padL = 24;
  const padR = 16;
  const padT = 20;
  const padB = 38;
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
        ? 'var(--ink-faint, #A39A8F)'
        : pt.level === 'High'
          ? 'var(--risk, #B3261E)'
          : pt.level === 'Medium'
            ? 'var(--gold, #D4A359)'
            : 'var(--safe, #1E6B4F)';
      const dateLabel = pt.date.slice(8, 10);
      return `
        <g class="crowd-bar-group" data-date="${pt.date}" style="cursor:pointer">
          <title>${pt.date} (${pt.dayLabel}): ${pt.level} — ${pt.isClosedSeason ? 'Seasonal Closure' : `Score ${pt.score}/100 (~${pt.estWaitMins}m wait)`}</title>
          <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="5" fill="${fill}" opacity="${isSelected ? '1' : '0.82'}"
            stroke="${isSelected ? 'var(--ink, #1F1D1A)' : 'none'}" stroke-width="${isSelected ? '2' : '0'}" />
          <text x="${x + barW / 2}" y="${padT + chartH + 15}" text-anchor="middle" font-size="10.5" fill="${isSelected ? 'var(--ink, #1F1D1A)' : 'var(--ink-muted, #5A534B)'}" font-weight="${isSelected ? '700' : '500'}">${dateLabel}</text>
          <text x="${x + barW / 2}" y="${padT + chartH + 28}" text-anchor="middle" font-size="9" fill="var(--ink-muted, #6E655B)">${pt.dayLabel.slice(0, 2)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="crowd-svg-chart" role="img" aria-label="15-day darshan crowd forecast bar chart">
      <line x1="${padL}" y1="${padT + chartH}" x2="${w - padR}" y2="${padT + chartH}" stroke="var(--chart-line, rgba(31,29,26,0.16))" stroke-width="1"/>
      <line x1="${padL}" y1="${padT + Math.round(chartH * 0.3)}" x2="${w - padR}" y2="${padT + Math.round(chartH * 0.3)}" stroke="var(--risk, #B3261E)" stroke-opacity="0.22" stroke-dasharray="3 3"/>
      ${bars}
    </svg>
  `;
}

export function renderRouteMapSvg(routeResult) {
  if (!routeResult || !routeResult.orderedTemples?.length) {
    return '<div class="empty-route-svg">Select temples and optimize to preview coordinate route path.</div>';
  }

  const pts = [routeResult.origin, ...routeResult.orderedTemples];
  const lats = pts.map((p) => p.lat);
  const lngs = pts.map((p) => p.lng);
  const minLat = Math.min(...lats) - 1.5;
  const maxLat = Math.max(...lats) + 1.5;
  const minLng = Math.min(...lngs) - 1.8;
  const maxLng = Math.max(...lngs) + 1.8;

  const w = 520;
  const h = 320;
  const pad = 44;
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
          fill="none" stroke="${isReturn ? 'var(--gold, #D4A359)' : 'var(--terracotta, #C85A17)'}" stroke-width="${isReturn ? '2' : '2.8'}"
          stroke-dasharray="${isReturn ? '5 4' : 'none'}" stroke-linecap="round" />
        <text x="${mx.toFixed(1)}" y="${(my - 3).toFixed(1)}" text-anchor="middle" font-size="10" fill="var(--ink-muted, #5A534B)" font-weight="600">${leg.distanceKm} km</text>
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
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isOrigin ? 11.5 : 10.5}" fill="${isOrigin ? 'var(--ink, #1F1D1A)' : 'var(--terracotta, #C85A17)'}" stroke="var(--surface-solid, #FFFCF7)" stroke-width="2.5"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--surface-solid, #FFFCF7)">${isOrigin ? 'S' : idx}</text>
          <rect x="${(p.x - 52).toFixed(1)}" y="${(p.y + 14).toFixed(1)}" width="104" height="19" rx="6" fill="var(--surface-solid, #FFFCF7)" fill-opacity="0.95" stroke="var(--chart-line, rgba(31,29,26,0.12))"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y + 26.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--ink, #1F1D1A)">${label.slice(0, 17)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="route-svg-map" role="img" aria-label="Optimized multi-temple route diagram">
      <rect width="${w}" height="${h}" rx="14" fill="var(--map-bg, #F2EBE0)" />
      ${legLines}
      ${nodeMarkers}
    </svg>
  `;
}
