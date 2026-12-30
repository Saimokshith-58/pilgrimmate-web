import { DEFAULT_THEME, TEMPLE_THEMES } from '../data/temple-visuals.js';

export function resolveTempleTheme(templeId) {
  if (templeId && TEMPLE_THEMES[templeId]) {
    return { templeId, ...TEMPLE_THEMES[templeId] };
  }
  return { ...DEFAULT_THEME };
}

export function applyTempleTheme(templeId, rootEl = typeof document !== 'undefined' ? document.documentElement : null) {
  const theme = resolveTempleTheme(templeId);
  if (rootEl && rootEl.style) {
    rootEl.style.setProperty('--bg', theme.bg);
    rootEl.style.setProperty('--bg-accent', theme.bgAccent);
    rootEl.style.setProperty('--surface-warm', theme.surfaceWarm);
    rootEl.style.setProperty('--terracotta', theme.terracotta);
    rootEl.style.setProperty('--terracotta-dark', theme.terracottaDark);
    rootEl.style.setProperty('--gold', theme.gold);
    rootEl.style.setProperty('--gold-bg', theme.goldBg);
  }
  return theme;
}
