import { DEFAULT_THEME, TEMPLE_THEMES } from '../data/temple-visuals.js';

export function resolveTempleTheme(templeId) {
  if (templeId && TEMPLE_THEMES[templeId]) {
    return { templeId, ...TEMPLE_THEMES[templeId] };
  }
  return { ...DEFAULT_THEME };
}

export function applyColorScheme(
  scheme = 'light',
  rootEl = typeof document !== 'undefined' ? document.documentElement : null
) {
  const normalized = scheme === 'dark' ? 'dark' : 'light';
  if (rootEl && rootEl.dataset) {
    rootEl.dataset.theme = normalized;
  }
  return normalized;
}

export function applyTempleTheme(
  templeId,
  rootEl = typeof document !== 'undefined' ? document.documentElement : null,
  colorScheme = rootEl?.dataset?.theme || 'light'
) {
  const theme = resolveTempleTheme(templeId);
  const isDark = colorScheme === 'dark';

  if (rootEl && rootEl.dataset) {
    rootEl.dataset.theme = isDark ? 'dark' : 'light';
  }
  if (rootEl && rootEl.style) {
    rootEl.style.setProperty('--bg', isDark ? '#111827' : theme.bg);
    rootEl.style.setProperty('--bg-accent', isDark ? '#0B1120' : theme.bgAccent);
    rootEl.style.setProperty(
      '--backdrop-overlay',
      isDark
        ? 'linear-gradient(180deg, rgba(17, 24, 39, 0.62) 0%, rgba(11, 16, 28, 0.86) 100%)'
        : theme.backdropOverlay || 'rgba(250, 246, 240, 0.34)'
    );
    rootEl.style.setProperty(
      '--surface-warm',
      isDark ? 'rgba(26, 35, 53, 0.88)' : theme.surfaceWarm
    );
    rootEl.style.setProperty('--terracotta', isDark ? '#D46E2A' : theme.terracotta);
    rootEl.style.setProperty('--terracotta-dark', isDark ? '#B85819' : theme.terracottaDark);
    rootEl.style.setProperty('--gold', isDark ? '#D4A359' : theme.gold);
    rootEl.style.setProperty('--gold-ink', isDark ? '#E8C27D' : theme.goldInk || theme.gold);
    rootEl.style.setProperty(
      '--gold-bg',
      isDark ? 'rgba(212, 163, 89, 0.16)' : theme.goldBg
    );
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
      heroCap.textContent = theme.themeName;
    }
  }
  return theme;
}
