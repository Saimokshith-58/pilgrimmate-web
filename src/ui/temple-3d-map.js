import { getTempleVisualSpec } from '../data/temple-visuals.js';
import { iconSvg } from './icons.js?v=1.1.0';

// Pure-JS 3D Perspective Projection & Painter's-Algorithm Architectural Renderer
// Zero external dependencies; works offline, on GitHub Pages, mobile touchscreens, and headless Chromium.

function shadeHex(hex, factor) {
  const clean = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

function makeBoxFaces(cx, cy, cz, sx, sy, sz, baseHex) {
  const hx = sx / 2;
  const hy = sy / 2;
  const v = [
    [cx - hx, cy - hy, cz],
    [cx + hx, cy - hy, cz],
    [cx + hx, cy + hy, cz],
    [cx - hx, cy + hy, cz],
    [cx - hx, cy - hy, cz + sz],
    [cx + hx, cy - hy, cz + sz],
    [cx + hx, cy + hy, cz + sz],
    [cx - hx, cy + hy, cz + sz]
  ];
  return [
    { pts: [v[4], v[5], v[6], v[7]], color: shadeHex(baseHex, 1.12) }, // top
    { pts: [v[0], v[1], v[5], v[4]], color: shadeHex(baseHex, 0.88) }, // south
    { pts: [v[1], v[2], v[6], v[5]], color: shadeHex(baseHex, 0.74) }, // east
    { pts: [v[2], v[3], v[7], v[6]], color: shadeHex(baseHex, 0.82) }, // north
    { pts: [v[3], v[0], v[4], v[7]], color: shadeHex(baseHex, 0.96) }  // west
  ];
}

function makePyramidFaces(cx, cy, cz, sx, sy, sz, baseHex) {
  const hx = sx / 2;
  const hy = sy / 2;
  const b = [
    [cx - hx, cy - hy, cz],
    [cx + hx, cy - hy, cz],
    [cx + hx, cy + hy, cz],
    [cx - hx, cy + hy, cz]
  ];
  const apex = [cx, cy, cz + sz];
  return [
    { pts: [b[0], b[1], apex], color: shadeHex(baseHex, 1.05) },
    { pts: [b[1], b[2], apex], color: shadeHex(baseHex, 0.78) },
    { pts: [b[2], b[3], apex], color: shadeHex(baseHex, 0.86) },
    { pts: [b[3], b[0], apex], color: shadeHex(baseHex, 0.98) }
  ];
}

export function build3DScenePrimitives(temple) {
  const { theme, blueprint } = getTempleVisualSpec(temple);
  const faces = [];

  // Base terrain platform
  const baseSlab = blueprint.hasHill ? '#9FB393' : '#DFD2BE';
  faces.push(...makeBoxFaces(0, 0, -0.22, 6.2, 5.6, 0.22, baseSlab));

  // Mountain / Himalayan slopes if hill temple
  if (blueprint.hasHill) {
    faces.push(...makePyramidFaces(-1.8, -1.6, 0, 2.6, 2.2, 1.9, '#7B8D80'));
    faces.push(...makePyramidFaces(1.7, -1.7, 0, 2.5, 2.1, 1.65, '#86978B'));
    faces.push(...makeBoxFaces(0, -0.2, 0, 3.6, 3.2, 0.45, '#C5B89E'));
  }

  // Sacred Water Tank / River Ghat
  if (blueprint.hasWaterTank) {
    faces.push(...makeBoxFaces(2.1, 0.9, 0.01, 1.5, 2.2, 0.08, theme.waterColor));
    faces.push(...makeBoxFaces(2.1, 0.9, 0, 1.75, 2.45, 0.05, theme.stoneShade));
  }

  // Outer Courtyard / Mandapam compound
  const baseZ = blueprint.hasHill ? 0.45 : 0;
  faces.push(...makeBoxFaces(0, 0.1, baseZ, 3.2, 2.8, 0.18, theme.stoneTop));

  if (blueprint.architecture === 'dravidian') {
    // Stepped Dravidian Gopuram (Entrance Tower)
    faces.push(...makeBoxFaces(-1.65, 1.15, baseZ + 0.18, 0.95, 0.8, 0.65, theme.stoneMain));
    faces.push(...makeBoxFaces(-1.65, 1.15, baseZ + 0.83, 0.72, 0.6, 0.45, theme.terracotta));
    faces.push(...makeBoxFaces(-1.65, 1.15, baseZ + 1.28, 0.5, 0.42, 0.38, theme.stoneMain));
    faces.push(...makePyramidFaces(-1.65, 1.15, baseZ + 1.66, 0.44, 0.36, 0.25, theme.gold));

    // Pillared Hall + Golden Inner Vimana
    faces.push(...makeBoxFaces(0, 0.1, baseZ + 0.18, 1.85, 1.4, 0.55, theme.stoneMain));
    faces.push(...makeBoxFaces(0, -0.15, baseZ + 0.73, 0.95, 0.95, 0.45, theme.gold));
    faces.push(...makePyramidFaces(0, -0.15, baseZ + 1.18, 0.8, 0.8, 0.55, theme.gold));
  } else if (blueprint.architecture === 'nagara') {
    // Curvilinear Nagara Temple Shikhara + Stepped Mandapas
    faces.push(...makeBoxFaces(0, 0.65, baseZ + 0.18, 1.5, 1.0, 0.48, theme.stoneMain));
    faces.push(...makePyramidFaces(0, 0.65, baseZ + 0.66, 1.2, 0.9, 0.45, theme.terracotta));
    faces.push(...makeBoxFaces(0, -0.35, baseZ + 0.18, 1.25, 1.25, 0.75, theme.stoneMain));
    faces.push(...makeBoxFaces(0, -0.35, baseZ + 0.93, 0.92, 0.92, 0.55, theme.stoneTop));
    faces.push(...makePyramidFaces(0, -0.35, baseZ + 1.48, 0.8, 0.8, 0.78, theme.gold));
  } else {
    // Himalayan / Hilltop Shrine + Winding Steps + Helipad/Drop Deck
    faces.push(...makeBoxFaces(0.2, -0.5, baseZ + 0.18, 1.4, 1.2, 0.65, theme.stoneMain));
    faces.push(...makePyramidFaces(0.2, -0.5, baseZ + 0.83, 1.45, 1.25, 0.65, theme.terracotta));
    faces.push(...makeBoxFaces(-1.8, 0.7, baseZ + 0.05, 1.0, 0.9, 0.12, theme.stoneShade));
  }

  // Queue / Pilgrim Pathway ribbons
  faces.push(...makeBoxFaces(-1.9, 1.7, 0.02, 1.1, 0.75, 0.14, theme.stoneShade));
  faces.push(...makeBoxFaces(1.85, 1.4, baseZ * 0.5 + 0.02, 0.95, 0.65, 0.12, theme.goldBg));

  return {
    theme,
    blueprint,
    faces
  };
}

const CAT_BADGE = {
  sanctum: { code: 'S', label: 'Sanctum', color: '#B84A24' },
  entry: { code: 'E', label: 'Entry Gate', color: '#245B84' },
  access: { code: 'A', label: 'Senior / Ramp', color: '#1E6B4F' },
  locker: { code: 'L', label: 'Lockers', color: '#9C6B19' },
  medical: { code: 'M', label: 'Medical Aid', color: '#B3261E' }
};

export function mountTemple3DMap(containerEl, temple, prefix = 'planner3d') {
  if (!containerEl || !temple) return null;
  const { theme, blueprint, faces } = build3DScenePrimitives(temple);

  let yaw = 0.65;
  let pitch = 0.58;
  let zoom = 1.0;
  let autoSpin = false;
  let activeCategory = 'all';
  let selectedLandmarkId = blueprint.landmarks[0]?.id || 'sanctum';
  let animId = null;

  containerEl.innerHTML = `
    <div class="temple-3d-shell">
      <div class="temple-3d-toolbar">
        <div>
          <strong>${temple.shortName} — Interactive 3D Campus &amp; Access Map</strong>
          <div class="temple-meta">${blueprint.architecture.replace('_', ' ').toUpperCase()} layout · Drag to rotate 3D · Click markers for gates, lockers &amp; senior paths</div>
        </div>
        <div class="temple-3d-controls">
          <button type="button" class="btn btn-sm" id="${prefix}ZoomInBtn" aria-label="Zoom In">${iconSvg('plus', 15)}</button>
          <button type="button" class="btn btn-sm" id="${prefix}ZoomOutBtn" aria-label="Zoom Out">${iconSvg('minus', 15)}</button>
          <button type="button" class="btn btn-sm" id="${prefix}AutoSpinBtn">${iconSvg('rotateCw', 14)}<span>Auto-Rotate</span></button>
          <button type="button" class="btn btn-sm" id="${prefix}ResetBtn">${iconSvg('refreshCw', 14)}<span>Reset View</span></button>
        </div>
      </div>

      <div class="chip-row" style="margin:10px 0;">
        <button type="button" class="chip t3d-layer-chip selected" data-cat="all">All Landmarks</button>
        <button type="button" class="chip t3d-layer-chip" data-cat="access">Senior &amp; Wheelchair</button>
        <button type="button" class="chip t3d-layer-chip" data-cat="locker">Lockers &amp; Entry</button>
        <button type="button" class="chip t3d-layer-chip" data-cat="medical">Medical &amp; Rest</button>
      </div>

      <div class="temple-3d-canvas-wrap">
        <canvas class="temple-3d-canvas" id="${prefix}Canvas" width="760" height="390" role="img" aria-label="Interactive 3D map of ${temple.shortName}"></canvas>
      </div>

      <div class="chip-row" id="${prefix}LandmarkButtons" style="margin-top:12px;"></div>
      <div class="alert-box alert-safe" id="${prefix}LandmarkDetail" style="margin-bottom:0;"></div>
    </div>
  `;

  const canvas = containerEl.querySelector(`#${prefix}Canvas`);
  const ctx = canvas.getContext('2d');
  const landmarkBtnContainer = containerEl.querySelector(`#${prefix}LandmarkButtons`);
  const detailBox = containerEl.querySelector(`#${prefix}LandmarkDetail`);

  function visibleLandmarks() {
    if (activeCategory === 'all') return blueprint.landmarks;
    if (activeCategory === 'locker') {
      return blueprint.landmarks.filter((l) => l.category === 'locker' || l.category === 'entry');
    }
    return blueprint.landmarks.filter((l) => l.category === activeCategory || l.category === 'sanctum');
  }

  function renderLandmarkPills() {
    const list = visibleLandmarks();
    landmarkBtnContainer.innerHTML = list
      .map((lm) => {
        const meta = CAT_BADGE[lm.category] || CAT_BADGE.sanctum;
        const active = lm.id === selectedLandmarkId;
        return `<button type="button" class="chip t3d-pin-btn ${active ? 'selected' : ''}" data-pin="${lm.id}">[${meta.code}] ${lm.label}</button>`;
      })
      .join('');

    landmarkBtnContainer.querySelectorAll('.t3d-pin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedLandmarkId = btn.dataset.pin;
        renderLandmarkPills();
        updateDetailBox();
        drawScene();
      });
    });
  }

  function updateDetailBox() {
    const lm = blueprint.landmarks.find((l) => l.id === selectedLandmarkId) || blueprint.landmarks[0];
    if (!lm) return;
    const meta = CAT_BADGE[lm.category] || CAT_BADGE.sanctum;
    detailBox.innerHTML = `<strong>[${meta.code}] ${lm.label} (${meta.label}):</strong> ${lm.detail}`;
  }

  function projectPoint([x, y, z]) {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const rx = x * cosY - y * sinY;
    const ry = x * sinY + y * cosY;

    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const py = ry * cosP - z * sinP;
    const pz = ry * sinP + z * cosP;

    const camDist = 11.5;
    const scale = (390 * zoom) / (camDist + py * 0.65);
    return {
      sx: canvas.width / 2 + rx * scale,
      sy: canvas.height * 0.56 - pz * scale,
      depth: py
    };
  }

  let projectedPins = [];

  function drawScene() {
    const isDark = typeof document !== 'undefined' && document.documentElement?.dataset?.theme === 'dark';
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (isDark) {
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(1, '#1E293B');
    } else {
      grad.addColorStop(0, theme.skyTop);
      grad.addColorStop(1, theme.skyBottom);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw subtle horizon compass hint
    ctx.fillStyle = isDark ? 'rgba(245, 239, 230, 0.58)' : 'rgba(31, 29, 26, 0.45)';
    ctx.font = '600 11px Plus Jakarta Sans, sans-serif';
    ctx.fillText(`3D Campus View · ${blueprint.waterLabel}`, 14, 22);

    // Painter's algorithm sort (farther depth first)
    const sorted = faces
      .map((f) => {
        const proj = f.pts.map(projectPoint);
        const avgDepth = proj.reduce((s, p) => s + p.depth, 0) / proj.length;
        return { proj, color: f.color, avgDepth };
      })
      .sort((a, b) => b.avgDepth - a.avgDepth);

    for (const face of sorted) {
      ctx.beginPath();
      face.proj.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fillStyle = face.color;
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(212, 163, 89, 0.22)' : 'rgba(31, 29, 26, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Project and draw clickable 3D landmark stems + pins
    projectedPins = visibleLandmarks()
      .map((lm) => {
        const baseZ = blueprint.hasHill ? lm.z + 0.52 : lm.z + 0.45;
        const ground = projectPoint([lm.x, lm.y, baseZ - 0.35]);
        const head = projectPoint([lm.x, lm.y, baseZ + 0.55]);
        return { lm, ground, head };
      })
      .sort((a, b) => b.head.depth - a.head.depth);

    for (const pin of projectedPins) {
      const { lm, ground, head } = pin;
      const meta = CAT_BADGE[lm.category] || CAT_BADGE.sanctum;
      const isSelected = lm.id === selectedLandmarkId;

      ctx.beginPath();
      ctx.moveTo(ground.sx, ground.sy);
      ctx.lineTo(head.sx, head.sy);
      ctx.strokeStyle = isDark
        ? (isSelected ? '#D4A359' : 'rgba(245, 239, 230, 0.55)')
        : (isSelected ? '#1F1D1A' : 'rgba(31, 29, 26, 0.45)');
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(head.sx, head.sy, isSelected ? 15 : 12, 0, Math.PI * 2);
      ctx.fillStyle = meta.color;
      ctx.fill();
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(meta.code, head.sx, head.sy);

      if (isSelected) {
        ctx.font = '700 11px Plus Jakarta Sans, sans-serif';
        const tw = ctx.measureText(lm.label).width + 14;
        const lx = Math.min(Math.max(tw / 2 + 8, head.sx), canvas.width - tw / 2 - 8);
        const ly = Math.max(24, head.sy - 26);
        ctx.fillStyle = isDark ? 'rgba(11, 17, 32, 0.94)' : 'rgba(31, 29, 26, 0.9)';
        ctx.beginPath();
        ctx.roundRect(lx - tw / 2, ly - 10, tw, 20, 6);
        ctx.fill();
        if (isDark) {
          ctx.strokeStyle = 'rgba(212, 163, 89, 0.65)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.fillStyle = '#FAF6F0';
        ctx.fillText(lm.label, lx, ly);
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  }

  // Pointer drag + tap-pin interaction
  let dragging = false;
  let moved = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    yaw += dx * 0.01;
    pitch = Math.max(0.28, Math.min(1.18, pitch + dy * 0.008));
    lastX = e.clientX;
    lastY = e.clientY;
    drawScene();
  });

  canvas.addEventListener('pointerup', (e) => {
    if (dragging && !moved) {
      const rect = canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
      const hit = projectedPins.find((p) => Math.hypot(p.head.sx - cx, p.head.sy - cy) <= 22);
      if (hit) {
        selectedLandmarkId = hit.lm.id;
        renderLandmarkPills();
        updateDetailBox();
        drawScene();
      }
    }
    dragging = false;
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom = Math.max(0.65, Math.min(1.65, zoom + (e.deltaY < 0 ? 0.08 : -0.08)));
      drawScene();
    },
    { passive: false }
  );

  containerEl.querySelector(`#${prefix}ZoomInBtn`).addEventListener('click', () => {
    zoom = Math.min(1.65, zoom + 0.14);
    drawScene();
  });
  containerEl.querySelector(`#${prefix}ZoomOutBtn`).addEventListener('click', () => {
    zoom = Math.max(0.65, zoom - 0.14);
    drawScene();
  });
  containerEl.querySelector(`#${prefix}ResetBtn`).addEventListener('click', () => {
    yaw = 0.65;
    pitch = 0.58;
    zoom = 1.0;
    drawScene();
  });

  const spinBtn = containerEl.querySelector(`#${prefix}AutoSpinBtn`);
  spinBtn.addEventListener('click', () => {
    autoSpin = !autoSpin;
    const labelSpan = spinBtn.querySelector('span');
    if (labelSpan) labelSpan.textContent = autoSpin ? 'Pause Spin' : 'Auto-Rotate';
    if (autoSpin) {
      const tick = () => {
        if (!autoSpin) return;
        yaw += 0.008;
        drawScene();
        animId = requestAnimationFrame(tick);
      };
      animId = requestAnimationFrame(tick);
    } else if (animId) {
      cancelAnimationFrame(animId);
    }
  });

  containerEl.querySelectorAll('.t3d-layer-chip').forEach((ch) => {
    ch.addEventListener('click', () => {
      containerEl.querySelectorAll('.t3d-layer-chip').forEach((c) => c.classList.remove('selected'));
      ch.classList.add('selected');
      activeCategory = ch.dataset.cat;
      renderLandmarkPills();
      drawScene();
    });
  });

  renderLandmarkPills();
  updateDetailBox();
  drawScene();

  return {
    destroy() {
      autoSpin = false;
      if (animId) cancelAnimationFrame(animId);
    },
    getState() {
      return { yaw, pitch, zoom, selectedLandmarkId };
    }
  };
}
