import { DEFAULT_THEME, TEMPLE_THEMES } from '../data/temple-visuals.js';

export function resolveTempleTheme(templeId) {
  if (templeId && TEMPLE_THEMES[templeId]) {
    return { templeId, ...TEMPLE_THEMES[templeId] };
  }
  return { ...DEFAULT_THEME };
}

export function applyTempleTheme(
  templeId,
  rootEl = typeof document !== 'undefined' ? document.documentElement : null
) {
  const theme = resolveTempleTheme(templeId);
  if (rootEl && rootEl.style) {
    rootEl.style.setProperty('--bg', theme.bg);
    rootEl.style.setProperty('--bg-accent', theme.bgAccent);
    rootEl.style.setProperty('--backdrop-overlay', theme.backdropOverlay || 'rgba(250, 247, 242, 0.30)');
    rootEl.style.setProperty('--surface-warm', theme.surfaceWarm);
    rootEl.style.setProperty('--terracotta', theme.terracotta);
    rootEl.style.setProperty('--terracotta-dark', theme.terracottaDark);
    rootEl.style.setProperty('--gold', theme.gold);
    rootEl.style.setProperty('--gold-bg', theme.goldBg);
  }
  if (typeof document !== 'undefined') {
    const backdropImg = document.getElementById('templeBackdropImg');
    if (backdropImg && theme.backdropImage) {
      backdropImg.setAttribute('src', theme.backdropImage);
    }
    const heroImg = document.getElementById('heroThemeImg');
    if (heroImg && theme.backdropImage) {
      heroImg.setAttribute('src', theme.backdropImage);
    }
    const heroCap = document.getElementById('heroArtCaption');
    if (heroCap) {
      heroCap.textContent = `${theme.themeName} · Full-page theme adapts automatically to your chosen temple`;
    }
  }
  return theme;
}
