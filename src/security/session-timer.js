// 15-Minute Inactivity Auto-Logout Timer with 60-Second Warning Toast
// Runs strictly for signed-in users so Guest Mode visitors are never interrupted.

export const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;
export const WARNING_BEFORE_MS = 60 * 1000;

export function createInactivityTimer({
  timeoutMs = INACTIVITY_TIMEOUT_MS,
  warningBeforeMs = WARNING_BEFORE_MS,
  onWarning = () => {},
  onWarningTick = () => {},
  onClearWarning = () => {},
  onTimeout = () => {},
  target = typeof window !== 'undefined' ? window : null
} = {}) {
  let warningTimer = null;
  let logoutTimer = null;
  let countdownInterval = null;
  let active = false;
  let warningShown = false;
  let lastActivityAt = 0;

  const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];

  function clearTimers() {
    if (warningTimer) clearTimeout(warningTimer);
    if (logoutTimer) clearTimeout(logoutTimer);
    if (countdownInterval) clearInterval(countdownInterval);
    warningTimer = null;
    logoutTimer = null;
    countdownInterval = null;
  }

  function scheduleTimers() {
    clearTimers();
    const safeWarningDelay = Math.max(0, timeoutMs - warningBeforeMs);
    let secsLeft = Math.max(1, Math.round(warningBeforeMs / 1000));

    warningTimer = setTimeout(() => {
      if (!active) return;
      warningShown = true;
      onWarning(secsLeft);
      countdownInterval = setInterval(() => {
        if (!active) return;
        secsLeft = Math.max(0, secsLeft - 1);
        onWarningTick(secsLeft);
      }, 1000);
    }, safeWarningDelay);

    logoutTimer = setTimeout(() => {
      if (!active) return;
      stop();
      onTimeout();
    }, timeoutMs);
  }

  function handleActivity() {
    if (!active) return;
    // Throttle passive activity resets to once per second
    const now = Date.now();
    if (!warningShown && now - lastActivityAt < 1000) return;
    reset();
  }

  function reset() {
    if (!active) return;
    lastActivityAt = Date.now();
    if (warningShown) {
      warningShown = false;
      onClearWarning();
    }
    scheduleTimers();
  }

  function start() {
    if (active) {
      reset();
      return;
    }
    active = true;
    warningShown = false;
    lastActivityAt = Date.now();
    if (target?.addEventListener) {
      events.forEach((ev) => target.addEventListener(ev, handleActivity, { passive: true }));
    }
    scheduleTimers();
  }

  function stop() {
    active = false;
    warningShown = false;
    clearTimers();
    onClearWarning();
    if (target?.removeEventListener) {
      events.forEach((ev) => target.removeEventListener(ev, handleActivity));
    }
  }

  return {
    start,
    reset,
    stop,
    isActive: () => active
  };
}
