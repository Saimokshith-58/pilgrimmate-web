import { TEMPLES, TEMPLE_MAP, ORIGIN_CITIES } from '../data/temples.js?v=1.3.0';
import { IRCTC_BOOKING_URL, TRAIN_QUOTAS, getTrainsForQuery } from '../data/trains.js?v=1.3.0';
import { getBusesForQuery } from '../data/buses.js?v=1.3.0';
import { recommendBestDates } from '../engines/crowd-predictor.js?v=1.3.0';
import { parseNaturalPilgrimagePrompt, generateCompletePilgrimagePlan } from '../engines/ai-planner.js?v=1.3.0';
import { optimizeTempleRoute } from '../engines/route-optimizer.js?v=1.3.0';
import { queryTempleRulesRag } from '../engines/rules-rag.js?v=1.3.0';
import { verifyBookingLink } from '../engines/scam-shield.js?v=1.3.0';
import { DISRUPTION_SCENARIOS, replanTripOnDisruption } from '../engines/dynamic-replanner.js?v=1.3.0';
import { I18N_STRINGS, buildSpokenItinerarySummary, buildSpokenAnswer } from '../engines/voice-i18n.js?v=1.3.0';
import { sanitizeText, sanitizeUrl, createThrottle, createDebounce } from '../security/guards.js?v=1.3.0';
import { createInactivityTimer } from '../security/session-timer.js?v=1.3.0';
import {
  isSupabaseConfigured,
  getCurrentSession,
  getSupabaseClient,
  signInWithGoogle,
  signInWithEmailOtp,
  verifyEmailOtp,
  signOutSession,
  fetchCloudItineraries,
  upsertCloudItinerary,
  deleteCloudItinerary,
  fetchSecurityAuditLogs,
  logSecurityEvent,
  deleteAllCloudUserData
} from '../security/supabase-client.js?v=1.3.0';
import {
  loadAppState,
  saveAppState,
  saveTripRecord,
  deleteTripRecord,
  updateProfileInfo,
  setManualBookingStatus,
  appendLocalAuditLog,
  clearAllLocalData,
  exportStateBackupJson,
  importStateBackupJson
} from '../storage/trip-store.js?v=1.3.0';
import { renderCrowdForecastSvg, renderRouteMapSvg } from './charts.js?v=1.3.0';
import { applyTempleTheme, applyColorScheme } from './theme-engine.js?v=1.3.0';
import { mountTemple3DMap } from './temple-3d-map.js?v=1.3.0';
import { iconSvg } from './icons.js?v=1.3.0';

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtInr(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;
}

function setControlLabel(el, text) {
  if (!el) return;
  const span = el.querySelector('.tab-label, .btn-label');
  if (span) {
    span.textContent = text;
  } else {
    el.textContent = text;
  }
}

let appState = loadAppState();
let selectedPlannerTempleIds = ['ttd'];
let selectedRouteTempleIds = ['ttd', 'srisailam', 'yadadri'];
let currentPlan = null;
let currentRouteResult = null;
let lastRagResult = null;
let currentLang = appState.profile.language || 'en';
let currentColorScheme = appState.profile.colorScheme === 'dark' ? 'dark' : 'light';
let activeThemeTempleId = 'ttd';
let activePlanner3d = null;
let activeModal3d = null;
let currentSession = null;
let cloudTrips = [];

// Client-side rate limiting / debouncing for planner & transit actions
const plannerThrottle = createThrottle(600);
const transitThrottle = createThrottle(200);
const dirBurstDebounce = createDebounce(() => renderDirectory(), 150);
let dirLastRunAt = 0;

function syncColorSchemeUI(scheme) {
  currentColorScheme = applyColorScheme(scheme);
  const btn = document.getElementById('themeModeToggleBtn');
  const iconWrap = document.getElementById('themeToggleIcon');
  const labelEl = document.getElementById('themeToggleLabel');
  const isDark = currentColorScheme === 'dark';
  if (btn) btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  if (iconWrap) iconWrap.innerHTML = iconSvg(isDark ? 'sun' : 'moon', 15);
  if (labelEl) labelEl.textContent = isDark ? 'Day' : 'Evening';
}

function syncSiteTheme(templeId) {
  activeThemeTempleId = TEMPLE_MAP[templeId] ? templeId : (selectedPlannerTempleIds[0] || 'ttd');
  const theme = applyTempleTheme(activeThemeTempleId, document.documentElement, currentColorScheme);
  const labelEl = document.getElementById('activeTempleThemeLabel');
  if (labelEl) labelEl.textContent = `Theme: ${theme.themeName}`;
  return theme;
}

function renderPlanner3dView(templeId) {
  const mount = document.getElementById('planner3dMount');
  const temple = TEMPLE_MAP[templeId] || TEMPLE_MAP[selectedPlannerTempleIds[0]] || TEMPLES[0];
  if (!mount || !temple) return;
  activePlanner3d?.destroy();
  activePlanner3d = mountTemple3DMap(mount, temple, 'planner3d');
  document.querySelectorAll('.planner-3d-switch-chip').forEach((ch) => {
    ch.classList.toggle('selected', ch.dataset.t3d === temple.id);
  });
}

// Elements
const els = {
  brandTagline: document.getElementById('brandTagline'),
  heroTitle: document.getElementById('heroTitle'),
  heroSubtitle: document.getElementById('heroSubtitle'),
  nlPromptInput: document.getElementById('nlPromptInput'),
  nlPlanBtn: document.getElementById('nlPlanBtn'),
  themeModeToggleBtn: document.getElementById('themeModeToggleBtn'),
  travelerBtn: document.getElementById('travelerBtn'),
  langBtns: document.querySelectorAll('.lang-btn'),
  tabBtns: document.querySelectorAll('.tab-btn'),
  toolBtns: document.querySelectorAll('.tool-link-btn'),
  views: {
    planner: document.getElementById('viewPlanner'),
    darshan: document.getElementById('viewDarshan'),
    trains: document.getElementById('viewTrains'),
    buses: document.getElementById('viewBuses'),
    directory: document.getElementById('viewDirectory'),
    route: document.getElementById('viewRoute'),
    shield: document.getElementById('viewShield'),
    trips: document.getElementById('viewTrips')
  },
  templeSelectionPills: document.getElementById('templeSelectionPills'),
  plannerOriginSelect: document.getElementById('plannerOriginSelect'),
  plannerStartDate: document.getElementById('plannerStartDate'),
  plannerDays: document.getElementById('plannerDays'),
  plannerAdults: document.getElementById('plannerAdults'),
  plannerSeniors: document.getElementById('plannerSeniors'),
  plannerChildren: document.getElementById('plannerChildren'),
  plannerBudget: document.getElementById('plannerBudget'),
  plannerSlot: document.getElementById('plannerSlot'),
  plannerMode: document.getElementById('plannerMode'),
  plannerWheelchair: document.getElementById('plannerWheelchair'),
  generatePlanBtn: document.getElementById('generatePlanBtn'),
  saveTripBtn: document.getElementById('saveTripBtn'),
  readItineraryBtn: document.getElementById('readItineraryBtn'),
  printItineraryBtn: document.getElementById('printItineraryBtn'),
  planOutputSection: document.getElementById('planOutputSection'),
  darshanTempleSelect: document.getElementById('darshanTempleSelect'),
  darshanDateInput: document.getElementById('darshanDateInput'),
  darshanContent: document.getElementById('darshanContent'),
  trainOriginSelect: document.getElementById('trainOriginSelect'),
  trainTempleSelect: document.getElementById('trainTempleSelect'),
  trainDateInput: document.getElementById('trainDateInput'),
  trainQuotaSelect: document.getElementById('trainQuotaSelect'),
  trainsContent: document.getElementById('trainsContent'),
  busOriginSelect: document.getElementById('busOriginSelect'),
  busTempleSelect: document.getElementById('busTempleSelect'),
  busDateInput: document.getElementById('busDateInput'),
  busTypeSelect: document.getElementById('busTypeSelect'),
  busesContent: document.getElementById('busesContent'),
  dirSearchInput: document.getElementById('dirSearchInput'),
  dirCircuitFilter: document.getElementById('dirCircuitFilter'),
  dirExtensionOnly: document.getElementById('dirExtensionOnly'),
  dirTempleGrid: document.getElementById('dirTempleGrid'),
  routeTemplePills: document.getElementById('routeTemplePills'),
  routeOriginSelect: document.getElementById('routeOriginSelect'),
  routeModeSelect: document.getElementById('routeModeSelect'),
  routeReturnCheck: document.getElementById('routeReturnCheck'),
  optimizeRouteBtn: document.getElementById('optimizeRouteBtn'),
  routeResults: document.getElementById('routeResults'),
  replannerButtons: document.getElementById('replannerButtons'),
  replanResults: document.getElementById('replanResults'),
  ragTempleSelect: document.getElementById('ragTempleSelect'),
  ragQuestionInput: document.getElementById('ragQuestionInput'),
  ragAskBtn: document.getElementById('ragAskBtn'),
  ragVoiceAskBtn: document.getElementById('ragVoiceAskBtn'),
  ragSpeakAnswerBtn: document.getElementById('ragSpeakAnswerBtn'),
  ragAnswerBox: document.getElementById('ragAnswerBox'),
  scamUrlInput: document.getElementById('scamUrlInput'),
  verifyLinkBtn: document.getElementById('verifyLinkBtn'),
  scamResultBox: document.getElementById('scamResultBox'),
  bookingTrackerRows: document.getElementById('bookingTrackerRows'),
  profileNameInput: document.getElementById('profileNameInput'),
  profileCitySelect: document.getElementById('profileCitySelect'),
  saveProfileBtn: document.getElementById('saveProfileBtn'),
  exportDataBtn: document.getElementById('exportDataBtn'),
  importDataInput: document.getElementById('importDataInput'),
  savedTripsList: document.getElementById('savedTripsList'),
  voiceDockMicBtn: document.getElementById('voiceDockMicBtn'),
  voiceDockStopBtn: document.getElementById('voiceDockStopBtn'),
  voiceDockStatus: document.getElementById('voiceDockStatus'),
  templeDetailModal: document.getElementById('templeDetailModal'),
  templeDetailTitle: document.getElementById('templeDetailTitle'),
  templeDetailBody: document.getElementById('templeDetailBody'),
  closeTempleModalBtn: document.getElementById('closeTempleModalBtn')
};

const VALID_TABS = new Set(Object.keys(els.views));

function switchTab(tabKey, { syncHash = true } = {}) {
  const safeTab = VALID_TABS.has(tabKey) ? tabKey : 'planner';
  els.tabBtns.forEach((btn) => {
    const active = btn.dataset.tab === safeTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  els.toolBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === safeTab);
  });
  Object.entries(els.views).forEach(([k, section]) => {
    if (!section) return;
    const show = k === safeTab;
    section.classList.toggle('hidden', !show);
    if (show) {
      // Restart smooth fade-in transition cleanly on every tab switch
      section.classList.remove('is-entering');
      void section.offsetWidth;
      section.classList.add('is-entering');
    }
  });
  if (safeTab === 'darshan') renderDarshanView();
  if (safeTab === 'trains') renderTrainsView();
  if (safeTab === 'buses') renderBusesView();
  if (syncHash && typeof window !== 'undefined') {
    const desiredHash = `#${safeTab}`;
    if (window.location.hash !== desiredHash) {
      window.history.replaceState(null, '', desiredHash);
    }
  }
}

function readTabFromHash() {
  const raw = (typeof window !== 'undefined' ? window.location.hash : '').replace('#', '').trim().toLowerCase();
  return VALID_TABS.has(raw) ? raw : 'planner';
}

function applyLanguage(lang) {
  currentLang = I18N_STRINGS[lang] ? lang : 'en';
  const copy = I18N_STRINGS[currentLang];
  appState = updateProfileInfo(appState, { language: currentLang });
  els.langBtns.forEach((b) => b.classList.toggle('active', b.dataset.lang === currentLang));
  els.brandTagline.textContent = copy.brandTagline;
  els.heroTitle.textContent = copy.heroTitle;
  els.heroSubtitle.textContent = copy.heroSubtitle;
  setControlLabel(document.getElementById('tabBtnPlanner'), copy.planTab);
  setControlLabel(document.getElementById('tabBtnDarshan'), copy.darshanTab);
  setControlLabel(document.getElementById('tabBtnTrains'), copy.trainsTab);
  setControlLabel(document.getElementById('tabBtnBuses'), copy.busesTab);
  setControlLabel(document.getElementById('tabBtnDirectory'), copy.directoryTab);
  setControlLabel(document.getElementById('tabBtnRoute'), copy.routeTab);
  setControlLabel(document.getElementById('tabBtnShield'), copy.shieldTab);
  setControlLabel(document.getElementById('tabBtnTrips'), copy.tripsTab);
  setControlLabel(els.nlPlanBtn, copy.nlPlanBtn);
  setControlLabel(els.generatePlanBtn, copy.generatePlanBtn);
  setControlLabel(els.saveTripBtn, copy.saveTripBtn);
  setControlLabel(els.readItineraryBtn, copy.readItineraryBtn);
  setControlLabel(els.printItineraryBtn, copy.printItineraryBtn);
  setControlLabel(els.voiceDockMicBtn, copy.voiceDockMicBtn);
  const headingIds = ['plannerHeading', 'darshanHeading', 'trainsHeading', 'busesHeading', 'directoryHeading', 'routeHeading', 'replannerHeading', 'ragHeading', 'scamHeading', 'profileHeading', 'tripsHeading'];
  headingIds.forEach((id) => {
    const node = document.getElementById(id);
    if (node && copy[id]) node.textContent = copy[id];
  });
  els.voiceDockStatus.textContent = copy.speakReady;
}

function speakText(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    els.voiceDockStatus.textContent = I18N_STRINGS[currentLang].voiceUnsupported;
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = I18N_STRINGS[currentLang].speechLocale;
  utter.rate = 0.96;
  utter.onstart = () => {
    els.voiceDockStopBtn.classList.remove('hidden');
    els.voiceDockStatus.textContent = `Speaking (${I18N_STRINGS[currentLang].langName})...`;
  };
  utter.onend = () => {
    els.voiceDockStopBtn.classList.add('hidden');
    els.voiceDockStatus.textContent = I18N_STRINGS[currentLang].speakReady;
  };
  utter.onerror = () => {
    els.voiceDockStopBtn.classList.add('hidden');
    els.voiceDockStatus.textContent = I18N_STRINGS[currentLang].speakReady;
  };
  window.speechSynthesis.speak(utter);
}

function startVoiceQuestion(targetInputEl, onAnswered) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    els.voiceDockStatus.textContent = I18N_STRINGS[currentLang].voiceUnsupported;
    switchTab('shield');
    els.ragQuestionInput.focus();
    return;
  }
  const recognition = new SR();
  recognition.lang = I18N_STRINGS[currentLang].speechLocale;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  els.voiceDockMicBtn.classList.add('listening');
  els.voiceDockStatus.textContent = I18N_STRINGS[currentLang].listening;
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    targetInputEl.value = transcript;
    els.voiceDockMicBtn.classList.remove('listening');
    if (onAnswered) onAnswered(transcript);
  };
  recognition.onerror = () => {
    els.voiceDockMicBtn.classList.remove('listening');
    els.voiceDockStatus.textContent = I18N_STRINGS[currentLang].voiceUnsupported;
  };
  recognition.onend = () => {
    els.voiceDockMicBtn.classList.remove('listening');
  };
  recognition.start();
}

function populateOriginSelects() {
  const originHtml = ORIGIN_CITIES.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  els.plannerOriginSelect.innerHTML = originHtml;
  els.routeOriginSelect.innerHTML = originHtml;
  els.profileCitySelect.innerHTML = originHtml;
  els.trainOriginSelect.innerHTML = originHtml;
  els.busOriginSelect.innerHTML = originHtml;

  const homeId = appState.profile.homeCityId || 'hyderabad';
  els.plannerOriginSelect.value = homeId;
  els.routeOriginSelect.value = homeId;
  els.profileCitySelect.value = homeId;
  els.trainOriginSelect.value = homeId;
  els.busOriginSelect.value = homeId;

  const templeOptionsHtml = TEMPLES.map((t) => `<option value="${esc(t.id)}">${esc(t.shortName)} — ${esc(t.state)}</option>`).join('');
  els.darshanTempleSelect.innerHTML = templeOptionsHtml;
  els.trainTempleSelect.innerHTML = templeOptionsHtml;
  els.busTempleSelect.innerHTML = templeOptionsHtml;
  els.darshanTempleSelect.value = activeThemeTempleId;
  els.trainTempleSelect.value = activeThemeTempleId;
  els.busTempleSelect.value = activeThemeTempleId;

  els.ragTempleSelect.innerHTML =
    '<option value="">All 18 Temples (Auto-detect)</option>' + templeOptionsHtml;
}

function renderTemplePills() {
  els.templeSelectionPills.innerHTML = TEMPLES.map((t) => {
    const active = selectedPlannerTempleIds.includes(t.id);
    return `<button type="button" class="chip ${active ? 'selected' : ''}" data-temple-id="${esc(t.id)}">${esc(t.shortName)}</button>`;
  }).join('');

  els.routeTemplePills.innerHTML = TEMPLES.map((t) => {
    const active = selectedRouteTempleIds.includes(t.id);
    return `<button type="button" class="chip ${active ? 'selected' : ''}" data-route-temple="${esc(t.id)}">${esc(t.shortName)}</button>`;
  }).join('');
}

function crowdBadgeClass(level) {
  if (level === 'Low') return 'badge-low';
  if (level === 'Medium') return 'badge-medium';
  return 'badge-high';
}

function renderPlanOutput(plan) {
  if (!plan) return;
  const b = plan.budgetAnalysis;
  const leadForecast = plan.crowdForecasts[0];
  const acc = plan.accessibilityAnalysis;

  const tierCardsHtml = b.comparisons
    .map((cfg) => {
      const isRec = cfg.tier === b.recommendedTier;
      return `
        <div class="tier-card ${isRec ? 'recommended' : ''}">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <strong>${esc(cfg.label)}</strong>
            ${isRec ? '<span class="badge badge-gold">Best Fit</span>' : ''}
          </div>
          <div class="tier-price">${fmtInr(cfg.grandTotalInr)}</div>
          <div class="temple-meta">${fmtInr(cfg.perPersonInr)} / pilgrim · ${cfg.roomsNeeded} room(s)</div>
          <ul style="padding-left:18px; margin:10px 0 0; font-size:0.84rem; color:var(--ink-muted);">
            <li>Tickets: ${fmtInr(cfg.breakdown.ticketsInr)}</li>
            <li>Stay (${cfg.nights} nights): ${fmtInr(cfg.breakdown.accommodationInr)}</li>
            <li>Transit: ${fmtInr(cfg.breakdown.transportInr)}</li>
            <li>Food &amp; Contingency: ${fmtInr(cfg.breakdown.foodInr + cfg.breakdown.contingencyInr)}</li>
          </ul>
        </div>
      `;
    })
    .join('');

  const dayCardsHtml = plan.dayWiseItinerary
    .map(
      (day) => `
      <div class="itinerary-day">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h4>Day ${day.day} · ${esc(day.templeName)}</h4>
          <span class="badge ${crowdBadgeClass(day.crowdLevel)}">Crowd: ${esc(day.crowdLevel)}</span>
        </div>
        <p style="margin:4px 0;"><strong>Morning:</strong> ${esc(day.morning)}</p>
        <p style="margin:4px 0;"><strong>Afternoon:</strong> ${esc(day.afternoon)}</p>
        <p style="margin:4px 0;"><strong>Evening:</strong> ${esc(day.evening)}</p>
        <div class="temple-meta"><strong>Stay Option:</strong> ${esc(day.stay)}</div>
      </div>
    `
    )
    .join('');

  const checklistHtml = plan.preVisitChecklist
    .map(
      (item, idx) => `
      <label style="display:flex; gap:10px; align-items:flex-start; margin-bottom:8px; cursor:pointer; font-size:0.9rem;">
        <input type="checkbox" style="width:18px; min-height:18px; margin-top:3px;" ${appState.checklistTicks[`chk_${idx}`] ? 'checked' : ''} data-chk-idx="chk_${idx}" class="checklist-box" />
        <span><strong>${esc(item.category)}:</strong> ${esc(item.text)}</span>
      </label>
    `
    )
    .join('');

  els.planOutputSection.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <h2>7-Category Pilgrimage Plan</h2>
        <span class="badge ${b.withinBudget ? 'badge-safe' : 'badge-warn'}">
          ${b.withinBudget ? `Within Budget (Surplus ${fmtInr(b.surplusInr)})` : `Tight by ${fmtInr(b.shortfallInr)} — Swaps Below`}
        </span>
      </div>
      <table class="summary-table">
        <tbody>
          <tr><th>Darshan</th><td>${plan.sevenCategories.darshan.map(esc).join('<br>')}</td></tr>
          <tr><th>Tickets &amp; Official Links</th><td>${plan.sevenCategories.tickets
            .map(
              (tk) =>
                `${esc(tk.templeName)}: ${esc(tk.darshanName)} (${fmtInr(tk.unitPriceInr)}/person → ${fmtInr(tk.totalInr)}) — <a href="${esc(tk.bookingPortalUrl)}" target="_blank" rel="noopener noreferrer">Official Portal ${iconSvg('externalLink', 13)}</a>`
            )
            .join('<br>')}</td></tr>
          <tr><th>Accommodation</th><td>${plan.sevenCategories.accommodation
            .map((st) => `${esc(st.templeName)}: ${esc(st.stayName)} (${st.nights}n · ${fmtInr(st.costInr)})`)
            .join('<br>') || 'Day trip (no overnight stay)'}</td></tr>
          <tr><th>Transport</th><td>${esc(plan.sevenCategories.transport)}</td></tr>
          <tr><th>Food &amp; Prasad</th><td>${esc(plan.sevenCategories.food)}</td></tr>
          <tr><th>Itinerary</th><td>${plan.sevenCategories.itineraryCount} day(s) · ${esc(acc.pace)} · Total road loop ${plan.routeAnalysis.totalDistanceKm} km</td></tr>
          <tr><th>Budget Total</th><td><strong>${esc(plan.sevenCategories.budgetSummary)}</strong></td></tr>
        </tbody>
      </table>
      <div class="alert-box ${b.withinBudget ? 'alert-safe' : 'alert-warn'}" style="margin-top:14px;">
        <strong>Budget Optimizer Advice:</strong>
        <ul style="margin:6px 0 0; padding-left:18px;">
          ${b.suggestions.map((s) => `<li>${esc(s)}</li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h2>Intelligent Budget Comparison (3 Configurations)</h2>
        <span class="temple-meta">Target: ${fmtInr(b.targetBudgetInr)} · ${plan.input.totalPilgrims} Pilgrims</span>
      </div>
      <div class="grid-3">${tierCardsHtml}</div>
    </div>

    <div class="grid-2">
      <div class="panel">
        <div class="panel-header">
          <h2>Darshan, Trains &amp; Buses Snapshot</h2>
          <span class="badge ${crowdBadgeClass(leadForecast.selected.level)}">Crowd: ${esc(leadForecast.selected.level)} (${leadForecast.selected.score}/100)</span>
        </div>
        <p style="margin-top:0; font-size:0.9rem;">
          <strong>${esc(leadForecast.templeName)}</strong> on <strong>${esc(leadForecast.selected.date)} (${esc(leadForecast.selected.dayLabel)})</strong>:
          ${leadForecast.selected.isClosedSeason ? esc(leadForecast.selected.limitedScheduleNote) : `Est. wait ~${leadForecast.selected.estWaitMins} mins. Open Darshan &amp; Crowd for slot cards, quota windows, and the 15-day forecast chart.`}
        </p>
        <div class="temple-meta" style="margin-bottom:14px;">
          Nearest Rail: ${esc(plan.orderedTemples[0]?.nearestRail || 'Check Trains tab')}
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm quick-tab-jump" data-jump="darshan">${iconSvg('calendar', 14)}<span>Open Darshan &amp; Crowd</span></button>
          <button type="button" class="btn btn-sm quick-tab-jump" data-jump="trains">${iconSvg('train', 14)}<span>Browse Trains</span></button>
          <button type="button" class="btn btn-sm quick-tab-jump" data-jump="buses">${iconSvg('bus', 14)}<span>Browse Buses</span></button>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h2>Accessibility &amp; Senior Care</h2>
          <span class="badge ${acc.alerts.length ? 'badge-warn' : 'badge-safe'}">${esc(acc.pace)}</span>
        </div>
        <p style="margin-top:0; font-size:0.9rem;">
          <strong>Total Estimated Walk:</strong> ${acc.totalWalkingKm} km (~${acc.totalSteps} steps total across selected temples).
        </p>
        ${acc.alerts.length ? `<div class="alert-box alert-warn">${acc.alerts.map(esc).join('<br>')}</div>` : ''}
        ${acc.templeAssessments
          .map(
            (a) => `
          <div style="margin-bottom:10px; padding-bottom:10px; border-bottom:1px solid var(--border); font-size:0.88rem;">
            <strong>${esc(a.templeName)}</strong> — <span class="badge badge-gold">${esc(a.readiness)}</span>
            <div>Assistive: ${a.assistiveOptions.map(esc).join(' · ')}</div>
            <div class="temple-meta">Medical: ${esc(a.medicalFacilities)}</div>
          </div>
        `
          )
          .join('')}
        <ul style="padding-left:18px; margin:8px 0 0; font-size:0.86rem; color:var(--ink-muted);">
          ${acc.dailyRestSchedule.map((r) => `<li>${esc(r)}</li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="grid-2">
      <div class="panel">
        <div class="panel-header">
          <h2>Day-Wise Pilgrimage Itinerary</h2>
        </div>
        ${dayCardsHtml}
      </div>
      <div class="panel">
        <div class="panel-header">
          <h2>Personalized Pre-Visit Checklist</h2>
        </div>
        ${checklistHtml}
      </div>
    </div>

    <div class="panel" id="planner3dSection">
      <div class="panel-header">
        <h2>Interactive 3D Temple Campus &amp; Access Map</h2>
        <span class="temple-meta">Visualizes temple architecture, senior/wheelchair routes, cloakrooms &amp; medical stations</span>
      </div>
      ${
        plan.orderedTemples.length > 1
          ? `<div class="chip-row" style="margin-bottom:10px;">
              ${plan.orderedTemples
                .map(
                  (t, i) =>
                    `<button type="button" class="chip planner-3d-switch-chip ${(activeThemeTempleId === t.id || (i === 0 && !plan.orderedTemples.some((x) => x.id === activeThemeTempleId))) ? 'selected' : ''}" data-t3d="${esc(t.id)}">${esc(t.shortName)} 3D</button>`
                )
                .join('')}
            </div>`
          : ''
      }
      <div id="planner3dMount"></div>
    </div>
  `;

  els.planOutputSection.querySelectorAll('.quick-tab-jump').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.jump));
  });

  els.planOutputSection.querySelectorAll('.checklist-box').forEach((box) => {
    box.addEventListener('change', () => {
      appState = saveAppState({
        ...appState,
        checklistTicks: { ...appState.checklistTicks, [box.dataset.chkIdx]: box.checked }
      });
    });
  });

  els.planOutputSection.querySelectorAll('.planner-3d-switch-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      syncSiteTheme(chip.dataset.t3d);
      renderPlanner3dView(chip.dataset.t3d);
    });
  });

  const firstTemple = plan.orderedTemples[0]?.id || 'ttd';
  const target3dId = plan.orderedTemples.some((t) => t.id === activeThemeTempleId) ? activeThemeTempleId : firstTemple;
  renderPlanner3dView(target3dId);
  renderBookingTracker();
}

function runPlannerFromControls() {
  const input = {
    originId: els.plannerOriginSelect.value,
    templeIds: selectedPlannerTempleIds.length ? selectedPlannerTempleIds : ['ttd'],
    startDate: els.plannerStartDate.value || '2027-01-20',
    days: Number(els.plannerDays.value) || 3,
    adults: Number(els.plannerAdults.value) || 1,
    seniors: Number(els.plannerSeniors.value) || 0,
    children: Number(els.plannerChildren.value) || 0,
    budgetInr: Number(els.plannerBudget.value) || 25000,
    preferredSlot: els.plannerSlot.value,
    travelMode: els.plannerMode.value,
    wheelchairNeeded: els.plannerWheelchair.value === 'yes'
  };
  currentPlan = generateCompletePilgrimagePlan(input);
  selectedRouteTempleIds = [...currentPlan.orderedTemples.map((t) => t.id)];
  els.routeOriginSelect.value = input.originId;
  els.routeModeSelect.value = input.travelMode;
  const primaryId = input.templeIds[input.templeIds.length - 1] || currentPlan.orderedTemples[0]?.id || 'ttd';
  els.darshanTempleSelect.value = primaryId;
  els.darshanDateInput.value = input.startDate;
  els.trainOriginSelect.value = input.originId;
  els.trainTempleSelect.value = primaryId;
  els.trainDateInput.value = input.startDate;
  els.busOriginSelect.value = input.originId;
  els.busTempleSelect.value = primaryId;
  els.busDateInput.value = input.startDate;
  syncSiteTheme(primaryId);
  renderTemplePills();
  renderPlanOutput(currentPlan);
  renderDarshanView();
  renderTrainsView();
  renderBusesView();
  runRouteOptimizer();
}

function renderDarshanView() {
  if (!els.darshanContent) return;
  const templeId = els.darshanTempleSelect.value || activeThemeTempleId || 'ttd';
  const dateStr = els.darshanDateInput.value || els.plannerStartDate.value || '2027-01-20';
  const temple = TEMPLE_MAP[templeId] || TEMPLES[0];
  const forecast = recommendBestDates(temple, dateStr);

  const slotCardsHtml = temple.darshanOptions
    .map(
      (opt) => `
      <article class="transit-card">
        <div class="transit-card-head">
          <div>
            <h3>${esc(opt.name)}</h3>
            <div class="temple-meta">${opt.priceInr === 0 ? 'Free / Counter Token' : `${fmtInr(opt.priceInr)} per pilgrim`} · Avg wait ~${opt.avgWaitMins} mins</div>
          </div>
          <span class="badge ${opt.advanceWindowDays >= 30 ? 'badge-gold' : 'badge-low'}">
            ${opt.advanceWindowDays > 1 ? `Opens ~${opt.advanceWindowDays}d prior` : opt.advanceWindowDays === 1 ? 'Daily / 1d Window' : 'Walk-in / Counter'}
          </span>
        </div>
        <div class="transit-detail-row">${iconSvg('clock', 14)}<span><strong>Slots:</strong> ${esc((opt.slotWindows || []).join(' · '))}</span></div>
        <div class="transit-detail-row">${iconSvg('ticket', 14)}<span><strong>ID Proof:</strong> ${esc(opt.idRequired)}</span></div>
        <p class="temple-meta" style="margin:6px 0 0; line-height:1.5;">${esc(opt.eligibility)}</p>
      </article>
    `
    )
    .join('');

  const quotaRowsHtml = temple.darshanOptions
    .map(
      (opt) => `
      <tr>
        <td><strong>${esc(opt.name)}</strong></td>
        <td>${opt.priceInr === 0 ? 'Free' : fmtInr(opt.priceInr)}</td>
        <td>${opt.advanceWindowDays > 1 ? `~${opt.advanceWindowDays} days ahead` : opt.advanceWindowDays === 1 ? 'Day prior / counter' : 'On arrival'}</td>
        <td>${esc(opt.idRequired)}</td>
      </tr>
    `
    )
    .join('');

  const altDateChips = (forecast.alternatives || [])
    .map(
      (alt) => `
      <button type="button" class="chip darshan-alt-date-chip" data-darshan-date="${esc(alt.date)}">
        ${esc(alt.date)} (${esc(alt.dayLabel)}) — ${esc(alt.level)} (${alt.score}/100)
      </button>
    `
    )
    .join('');

  els.darshanContent.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2>${esc(temple.shortName)} — Smart Crowd Forecast</h2>
          <div class="temple-meta">${esc(temple.city)}, ${esc(temple.state)} · Peak: ${esc(temple.peakDayLabels)}</div>
        </div>
        <span class="badge ${crowdBadgeClass(forecast.selected.level)}">${esc(forecast.selected.level)} (${forecast.selected.score}/100)</span>
      </div>
      <p style="margin-top:0; font-size:0.92rem;">
        On <strong>${esc(forecast.selected.date)} (${esc(forecast.selected.dayLabel)})</strong>:
        ${forecast.selected.isClosedSeason ? esc(forecast.selected.limitedScheduleNote) : `Est. wait ~${forecast.selected.estWaitMins} mins. ${esc(forecast.selected.recommendedWindow)}`}
      </p>
      <div class="temple-meta" style="margin-bottom:12px;">
        Drivers: ${forecast.selected.factors.map(esc).join(' · ')}
      </div>
      ${renderCrowdForecastSvg(forecast)}
      <div style="margin-top:14px;">
        <div class="temple-meta"><strong>Click a Lower-Crowd Alternate Date:</strong></div>
        <div class="chip-row">${altDateChips || '<span class="temple-meta">Selected date is already among the calmest days.</span>'}</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h2>Darshan Slot Options</h2>
        <a class="btn btn-primary btn-sm" href="${esc(temple.bookingPortalUrl)}" target="_blank" rel="noopener noreferrer">Official Booking Portal ${iconSvg('externalLink', 13)}</a>
      </div>
      <div class="transit-grid">${slotCardsHtml}</div>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h2>Quota Booking Windows &amp; Required ID</h2>
        <span class="temple-meta">Always confirm release dates directly on the official shrine portal</span>
      </div>
      <div class="table-scroll">
        <table class="summary-table">
          <thead><tr><th>Darshan / Quota</th><th>Fee</th><th>Advance Window</th><th>ID Required</th></tr></thead>
          <tbody>${quotaRowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;

  els.darshanContent.querySelectorAll('[data-darshan-date]').forEach((el) => {
    el.addEventListener('click', () => {
      els.darshanDateInput.value = el.dataset.darshanDate;
      els.plannerStartDate.value = el.dataset.darshanDate;
      renderDarshanView();
    });
  });
  els.darshanContent.querySelectorAll('[data-date]').forEach((el) => {
    el.addEventListener('click', () => {
      els.darshanDateInput.value = el.dataset.date;
      els.plannerStartDate.value = el.dataset.date;
      renderDarshanView();
    });
  });
}

function renderTrainsView() {
  if (!els.trainsContent) return;
  const originId = els.trainOriginSelect.value || els.plannerOriginSelect.value || 'hyderabad';
  const templeId = els.trainTempleSelect.value || activeThemeTempleId || 'ttd';
  const dateStr = els.trainDateInput.value || els.plannerStartDate.value || '2027-01-20';
  const quota = els.trainQuotaSelect.value || 'GN';
  const quotaInfo = TRAIN_QUOTAS.find((q) => q.id === quota) || TRAIN_QUOTAS[0];
  const res = getTrainsForQuery({ originId, templeId, dateStr, quota });

  const irctcBtn = document.getElementById('irctcGlobalBtn');
  if (irctcBtn) irctcBtn.href = IRCTC_BOOKING_URL;

  const trainCardsHtml = res.trains
    .map(
      (tr) => `
      <article class="transit-card">
        <div class="transit-card-head">
          <div>
            <div class="transit-code-row">
              <span class="badge badge-gold">${esc(tr.number)}</span>
              <span class="badge ${tr.runsOnDay ? 'badge-safe' : 'badge-warn'}">${tr.runsOnDay ? 'Runs on Selected Day' : 'Check Running Days'}</span>
            </div>
            <h3>${esc(tr.name)}</h3>
            <div class="temple-meta">${esc(tr.fromCode)} → ${esc(tr.toCode)} · via ${esc(tr.boardingHubLabel)}</div>
          </div>
          <div class="transit-time-block">
            <strong>${esc(tr.departure)} → ${esc(tr.arrival)}</strong>
            <span class="temple-meta">${esc(tr.duration)}</span>
          </div>
        </div>
        <div class="transit-detail-row">${iconSvg('calendar', 14)}<span>Runs: ${esc(tr.days.length === 7 ? 'Daily' : tr.days.join(', '))}</span></div>
        <div class="transit-class-grid">
          ${tr.classAvailability
            .map(
              (c) => `
            <div class="transit-class-pill" title="${esc(c.avail.detail)}">
              <span class="transit-cls-name">${esc(c.cls)}</span>
              <span class="badge ${c.avail.badgeClass}">${esc(c.avail.label)}</span>
              <span class="temple-meta">${c.fare ? fmtInr(c.fare) : 'Check'}</span>
            </div>
          `
            )
            .join('')}
        </div>
        <p class="temple-meta" style="margin:6px 0 0;">${esc(tr.note)}</p>
        <div style="margin-top:10px;">
          <a class="btn btn-sm btn-primary" href="${esc(IRCTC_BOOKING_URL)}" target="_blank" rel="noopener noreferrer">Check Live Availability on IRCTC ${iconSvg('externalLink', 13)}</a>
        </div>
      </article>
    `
    )
    .join('');

  els.trainsContent.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2>${esc(res.station?.code || '')} — ${esc(res.station?.name || '')}</h2>
          <div class="temple-meta">Nearest station to <strong>${esc(res.temple?.shortName)}</strong> (${res.station?.distanceKm ?? '?'} km)${res.station?.altCode ? ` · Alt: ${esc(res.station.altCode)}` : ''}</div>
        </div>
        <span class="badge badge-gold">Quota: ${esc(quotaInfo.shortLabel)}</span>
      </div>
      <div class="transit-detail-row" style="margin-bottom:0;">${iconSvg('mapPin', 15)}<span><strong>Last-Mile Transfer:</strong> ${esc(res.station?.transferNote || '')}</span></div>
      ${res.usedFallback ? `<div class="alert-box alert-warn" style="margin-bottom:0;">No direct train listed from <strong>${esc(res.originCityLabel)}</strong>. Showing major trains into <strong>${esc(res.station?.code)}</strong> from primary connecting hubs—connect via rail hub on IRCTC.</div>` : ''}
    </div>

    <div class="transit-grid">${trainCardsHtml}</div>

    <div class="alert-box alert-safe">
      <strong>Availability Estimate Note:</strong> AVL / RAC / WL badges are estimated from PilgrimMate's crowd model for <strong>${esc(dateStr)}</strong>, days to travel, and <strong>${esc(quotaInfo.label)}</strong>. Always confirm exact live berths and fares directly on <a href="${esc(IRCTC_BOOKING_URL)}" target="_blank" rel="noopener noreferrer">irctc.co.in</a>.
    </div>
  `;
}

function renderBusesView() {
  if (!els.busesContent) return;
  const originId = els.busOriginSelect.value || els.plannerOriginSelect.value || 'hyderabad';
  const templeId = els.busTempleSelect.value || activeThemeTempleId || 'ttd';
  const dateStr = els.busDateInput.value || els.plannerStartDate.value || '2027-01-20';
  const busType = els.busTypeSelect.value || 'all';
  const res = getBusesForQuery({ originId, templeId, dateStr, busType });

  const ghatHtml = res.ghatShuttle
    ? `
    <div class="panel ghat-shuttle-card">
      <div class="panel-header">
        <div style="display:flex; align-items:center; gap:8px;">
          ${iconSvg('mountain', 20)}
          <h2>Last-Mile Hill &amp; Ghat Shuttle</h2>
        </div>
        <span class="badge badge-gold">Hill Temple Transfer</span>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div>
          <div class="transit-detail-row">${iconSvg('mapPin', 14)}<span><strong>Route:</strong> ${esc(res.ghatShuttle.route)}</span></div>
          <div class="transit-detail-row">${iconSvg('bus', 14)}<span><strong>Operator:</strong> ${esc(res.ghatShuttle.operator)}</span></div>
          <div class="transit-detail-row">${iconSvg('clock', 14)}<span><strong>Timing:</strong> ${esc(res.ghatShuttle.timing)}</span></div>
        </div>
        <div>
          <div class="transit-detail-row">${iconSvg('ticket', 14)}<span><strong>Fare:</strong> ${esc(res.ghatShuttle.fare)}</span></div>
          <div class="transit-detail-row">${iconSvg('heartPulse', 14)}<span><strong>Senior Tip:</strong> ${esc(res.ghatShuttle.seniorTip)}</span></div>
        </div>
      </div>
    </div>
  `
    : '';

  const busCardsHtml = res.buses.length
    ? res.buses
        .map(
          (b) => `
        <article class="transit-card">
          <div class="transit-card-head">
            <div>
              <div class="transit-code-row">
                <span class="badge ${b.isGovt ? 'badge-safe' : 'badge-gold'}">${esc(b.operatorCode)}</span>
                <span class="badge badge-low">${esc(b.busType)}</span>
              </div>
              <h3>${esc(b.service)}</h3>
              <div class="temple-meta">From ${esc(b.fromCityLabel)} · ${esc(b.operatorFullName)}</div>
            </div>
            <div class="transit-time-block">
              <span class="badge ${b.avail.badgeClass}">${esc(b.avail.label)}</span>
              <strong style="margin-top:4px;">${fmtInr(b.fareMin)}–${fmtInr(b.fareMax)}</strong>
            </div>
          </div>
          <div class="transit-detail-row">${iconSvg('clock', 14)}<span><strong>${esc(b.departure)} → ${esc(b.arrival)}</strong> (${esc(b.duration)}) · ${esc(b.frequency)}</span></div>
          <div class="transit-detail-row">${iconSvg('mapPin', 14)}<span><strong>Board:</strong> ${esc(b.boarding)}</span></div>
          <div class="transit-detail-row">${iconSvg('mapPin', 14)}<span><strong>Drop:</strong> ${esc(b.dropping)}</span></div>
          <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
            ${b.isGovt ? `<a class="btn btn-sm btn-primary" href="${esc(b.officialBookingUrl)}" target="_blank" rel="noopener noreferrer">Official ${esc(b.operatorCode)} ${iconSvg('externalLink', 13)}</a>` : ''}
            <a class="btn btn-sm ${b.isGovt ? '' : 'btn-primary'}" href="${esc(b.redbusUrl)}" target="_blank" rel="noopener noreferrer">Check on RedBus ${iconSvg('externalLink', 13)}</a>
          </div>
        </article>
      `
        )
        .join('')
    : '<div class="panel"><div class="temple-meta">No buses match that exact bus type filter. Switch Bus Type to "All Bus Types" to see all Govt RTC and AC options.</div></div>';

  els.busesContent.innerHTML = `
    ${ghatHtml}
    ${res.usedFallback ? `<div class="alert-box alert-warn">No direct bus listed from <strong>${esc(res.originCityLabel)}</strong>. Showing major Govt RTC &amp; AC Sleeper/Volvo services to <strong>${esc(res.temple?.shortName)}</strong> from main regional hubs.</div>` : ''}
    <div class="transit-grid">${busCardsHtml}</div>
    <div class="alert-box alert-safe">
      <strong>Seat Estimate Note:</strong> Badges reflect expected crowd demand for <strong>${esc(dateStr)}</strong>. Verify exact boarding times and live seat maps on official state RTC sites or RedBus.
    </div>
  `;
}

function renderDirectory() {
  const q = sanitizeText(els.dirSearchInput.value, 120).toLowerCase();
  const circuit = els.dirCircuitFilter.value;
  const extOnly = els.dirExtensionOnly.value === 'extension';

  const list = TEMPLES.filter((t) => {
    if (extOnly && !t.extensionSupported) return false;
    if (circuit === 'AP-TS' && !(t.state === 'Andhra Pradesh' || t.state === 'Telangana')) return false;
    if (circuit === 'South' && t.region !== 'South') return false;
    if (circuit === 'Jyotirlinga' && !(t.circuit.includes('Jyotirlinga') || t.region === 'West')) return false;
    if (circuit === 'Himalayan' && !(t.region === 'North' || t.region === 'East')) return false;
    if (q) {
      const hay = `${t.name} ${t.shortName} ${t.deity} ${t.city} ${t.state} ${t.circuit}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  els.dirTempleGrid.innerHTML = list
    .map(
      (t) => `
    <article class="temple-card">
      <div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <h3>${esc(t.shortName)}</h3>
          <span class="badge ${t.accessibility.seniorScore === 'Easy' ? 'badge-safe' : t.accessibility.seniorScore === 'Moderate' ? 'badge-warn' : 'badge-high'}">
            Senior: ${esc(t.accessibility.seniorScore)}
          </span>
        </div>
        <div class="temple-meta">${esc(t.deity)} · ${esc(t.city)}, ${esc(t.state)}</div>
        <p style="font-size:0.86rem; margin:10px 0 8px;">
          <strong>Hours:</strong> ${esc(t.openHours.display)}<br>
          <strong>Darshan:</strong> ${esc(t.darshanOptions[0]?.name)} (${fmtInr(t.darshanOptions[0]?.priceInr)})<br>
          <strong>Rooms:</strong> ${fmtInr(t.accommodation.devasthanam.minInr)}–${fmtInr(t.accommodation.comfort.maxInr)}/night
        </p>
        ${t.extensionSupported ? '<span class="badge badge-gold">Autofill Extension Ready</span>' : ''}
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
        <button type="button" class="btn btn-sm btn-primary dir-add-btn" data-id="${esc(t.id)}">Add to Planner</button>
        <button type="button" class="btn btn-sm dir-inspect-btn" data-id="${esc(t.id)}">3D View &amp; Rules</button>
        <a class="btn btn-sm" href="${esc(sanitizeUrl(t.bookingPortalUrl, { allowRelative: false }))}" target="_blank" rel="noopener noreferrer">Official Site ${iconSvg('externalLink', 13)}</a>
      </div>
    </article>
  `
    )
    .join('');

  els.dirTempleGrid.querySelectorAll('.dir-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (!selectedPlannerTempleIds.includes(id)) selectedPlannerTempleIds.push(id);
      syncSiteTheme(id);
      renderTemplePills();
      runPlannerFromControls();
      switchTab('planner');
    });
  });

  els.dirTempleGrid.querySelectorAll('.dir-inspect-btn').forEach((btn) => {
    btn.addEventListener('click', () => openTempleModal(btn.dataset.id));
  });
}

function openTempleModal(templeId) {
  const t = TEMPLE_MAP[templeId];
  if (!t) return;
  syncSiteTheme(templeId);
  els.templeDetailTitle.textContent = t.name;
  els.templeDetailBody.innerHTML = `
    <p><strong>City &amp; State:</strong> ${esc(t.city)}, ${esc(t.state)} | <strong>Nearest Rail:</strong> ${esc(t.nearestRail)}</p>
    <p><strong>Dress Code:</strong> ${esc(t.rules.dressCode)}</p>
    <p><strong>Mobiles &amp; Lockers:</strong> ${esc(t.rules.electronicsAndMobile)} ${esc(t.rules.footwearAndLuggage)}</p>
    <p><strong>Senior &amp; Wheelchair Info:</strong> ${esc(t.accessibility.seniorRecommendation)} Assistive options: ${t.accessibility.assistiveOptions.map(esc).join(', ')}.</p>
    <p><strong>Medical Aid:</strong> ${esc(t.accessibility.medicalFacilities)}</p>
    <div id="modal3dMount" style="margin-top:14px;"></div>
    <div style="margin-top:14px;">
      <a class="btn btn-primary btn-sm" href="${esc(sanitizeUrl(t.bookingPortalUrl, { allowRelative: false }))}" target="_blank" rel="noopener noreferrer">Open Official Booking Portal ${iconSvg('externalLink', 13)}</a>
    </div>
  `;
  els.templeDetailModal.classList.remove('hidden');
  activeModal3d?.destroy();
  activeModal3d = mountTemple3DMap(document.getElementById('modal3dMount'), t, 'modal3d');
}

function runRouteOptimizer() {
  currentRouteResult = optimizeTempleRoute({
    originId: els.routeOriginSelect.value || els.plannerOriginSelect.value,
    templeIds: selectedRouteTempleIds,
    mode: els.routeModeSelect.value,
    groupSize: (Number(els.plannerAdults.value) || 4) + (Number(els.plannerSeniors.value) || 0),
    returnToOrigin: els.routeReturnCheck.value === 'yes',
    travelMonth: Number((els.plannerStartDate.value || '2027-01-20').slice(5, 7)) || 1
  });

  const r = currentRouteResult;
  if (!r.orderedTemples.length) {
    els.routeResults.innerHTML = '<div class="alert-box alert-warn">Select at least one temple above to optimize travel order.</div>';
    return;
  }

  const orderLabels = [r.origin.name.split(',')[0], ...r.orderedTemples.map((t) => t.shortName)];
  if (els.routeReturnCheck.value === 'yes') orderLabels.push(r.origin.name.split(',')[0]);

  els.routeResults.innerHTML = `
    <div class="grid-2">
      <div>
        <div class="alert-box alert-safe" style="margin-top:0;">
          <strong>${esc(r.algorithm)}</strong><br>
          <strong>Optimal Sequence:</strong> ${orderLabels.map(esc).join(' → ')}<br>
          <strong>Total Distance:</strong> ${r.totalDistanceKm} km (~${r.totalHours} hrs) · <strong>Est. Transit:</strong> ${fmtInr(r.totalTransitCostInr)}
          ${r.distanceSavedKm > 0 ? `<br><strong>Saved vs. selection order:</strong> ${r.distanceSavedKm} km saved!` : ''}
        </div>
        ${r.warnings.length ? `<div class="alert-box alert-warn">${r.warnings.map(esc).join('<br>')}</div>` : ''}
        <table class="summary-table">
          <thead><tr><th>Leg</th><th>Segment</th><th>Distance &amp; Time</th><th>Est. Cost</th></tr></thead>
          <tbody>
            ${r.legs
              .map(
                (l) => `
              <tr>
                <td>#${l.step}</td>
                <td>${esc(l.from)} → ${esc(l.to)}<br><span class="temple-meta">${esc(l.modeLabel)}</span></td>
                <td>${l.distanceKm} km (~${l.hours}h)</td>
                <td>${fmtInr(l.costInr)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div>${renderRouteMapSvg(r)}</div>
    </div>
  `;
}

function renderReplannerButtons() {
  els.replannerButtons.innerHTML = DISRUPTION_SCENARIOS.map(
    (s) => `<button type="button" class="chip replan-chip" data-scenario="${esc(s.id)}">${esc(s.label)}</button>`
  ).join('');

  els.replannerButtons.querySelectorAll('.replan-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      els.replannerButtons.querySelectorAll('.replan-chip').forEach((c) => c.classList.remove('selected'));
      btn.classList.add('selected');
      const res = replanTripOnDisruption(currentPlan, btn.dataset.scenario);
      const deltaSign = res.budgetDeltaInr > 0 ? `+${fmtInr(res.budgetDeltaInr)}` : res.budgetDeltaInr < 0 ? `-${fmtInr(Math.abs(res.budgetDeltaInr))}` : '₹0';
      els.replanResults.innerHTML = `
        <div class="alert-box alert-warn">
          <strong>Re-Planned for "${esc(res.scenarioLabel)}"</strong> · Revised Est. Budget: <strong>${fmtInr(res.revisedTotalInr)}</strong> (${deltaSign})
          <ul style="margin:6px 0 0; padding-left:18px;">
            ${res.adjustments.map((a) => `<li>${esc(a)}</li>`).join('')}
          </ul>
        </div>
        ${res.revisedDays.slice(0, 2).map((d) => `<div class="itinerary-day"><h4>Adjusted Day ${d.day} · ${esc(d.templeName)}</h4><p style="margin:4px 0;"><strong>Morning:</strong> ${esc(d.morning)}</p><p style="margin:4px 0;"><strong>Afternoon:</strong> ${esc(d.afternoon)}</p><p style="margin:4px 0;"><strong>Evening:</strong> ${esc(d.evening)}</p></div>`).join('')}
      `;
    });
  });
}

function runRagQuery() {
  const q = sanitizeText(els.ragQuestionInput.value, 400);
  const preferredId = els.ragTempleSelect.value;
  lastRagResult = queryTempleRulesRag(q || 'Tirupati dress code and mobile phone rules', preferredId);
  els.ragSpeakAnswerBtn.classList.remove('hidden');

  const safeSrc = sanitizeUrl(lastRagResult.passages[0]?.source || '#', { allowRelative: false });
  els.ragAnswerBox.innerHTML = `
    <div class="alert-box alert-safe">
      <strong>Grounded Answer (${esc(lastRagResult.templeName)}):</strong>
      <div style="margin-top:6px; white-space:pre-line;">${esc(lastRagResult.answer)}</div>
      <div class="temple-meta" style="margin-top:8px;">
        Verified Source: <a href="${esc(safeSrc)}" target="_blank" rel="noopener noreferrer">${esc(safeSrc === '#' ? '' : safeSrc)}</a>
      </div>
    </div>
  `;
}

function runScamVerify() {
  const rawInput = sanitizeText(els.scamUrlInput.value, 320);
  const res = verifyBookingLink(rawInput);
  const cls = res.status === 'verified' && res.riskLevel === 'Verified Official' ? 'alert-safe' : res.status === 'high_risk' || res.status === 'invalid' ? 'alert-risk' : 'alert-warn';
  const safeRedirect = res.officialRedirectUrl ? sanitizeUrl(res.officialRedirectUrl, { allowRelative: false }) : '';
  els.scamResultBox.innerHTML = `
    <div class="alert-box ${cls}">
      <strong>${esc(res.riskLevel)}: ${esc(res.headline)}</strong>
      <ul style="margin:6px 0 0; padding-left:18px;">
        ${res.reasons.map((r) => `<li>${esc(r)}</li>`).join('')}
      </ul>
      ${safeRedirect && safeRedirect !== '#' ? `<div style="margin-top:12px;"><a class="btn btn-sm btn-primary" href="${esc(safeRedirect)}" target="_blank" rel="noopener noreferrer">Go to Verified ${esc(res.matchedTemple)} Portal ${iconSvg('externalLink', 13)}</a></div>` : ''}
    </div>
  `;
}

function renderBookingTracker() {
  const items = currentPlan?.bookingChecklist || [];
  if (!items.length) {
    els.bookingTrackerRows.innerHTML = '<div class="temple-meta">Generate a trip plan to track official booking windows and IDs.</div>';
    return;
  }
  els.bookingTrackerRows.innerHTML = `
    <table class="summary-table">
      <thead><tr><th>Temple</th><th>Pass &amp; Advance Window</th><th>Required ID</th><th>Official Domain</th><th>Manual Status</th></tr></thead>
      <tbody>
        ${items
          .map((item) => {
            const curStatus = appState.manualBookingStatuses[item.templeId] || item.manualStatus;
            return `
            <tr>
              <td><strong>${esc(item.templeName)}</strong></td>
              <td>${esc(item.passName)}<br><span class="temple-meta">${item.advanceWindowDays ? `Opens ~${item.advanceWindowDays} days ahead` : 'Walk-in / Daily Counter'}</span></td>
              <td>${esc(item.idRequired)}</td>
              <td><a href="${esc(sanitizeUrl(item.bookingPortalUrl, { allowRelative: false }))}" target="_blank" rel="noopener noreferrer">${esc(item.officialDomain)} ${iconSvg('externalLink', 13)}</a></td>
              <td>
                <select class="booking-status-select" data-temple="${esc(item.templeId)}">
                  ${['Not Started', 'Prepared', 'Booked', 'Confirmed'].map((s) => `<option value="${s}" ${curStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </td>
            </tr>
          `;
          })
          .join('')}
      </tbody>
    </table>
  `;

  els.bookingTrackerRows.querySelectorAll('.booking-status-select').forEach((sel) => {
    sel.addEventListener('change', () => {
      appState = setManualBookingStatus(appState, sel.dataset.temple, sel.value);
    });
  });
}

function showToastNotice(targetEl, msg, variant = 'alert-safe') {
  if (!targetEl) return;
  targetEl.className = `alert-box ${variant}`;
  targetEl.textContent = sanitizeText(msg, 320);
  targetEl.classList.remove('hidden');
}

function recordAudit(eventType, metadata = {}) {
  appState = appendLocalAuditLog(appState, eventType, metadata);
  if (currentSession?.user?.id) {
    logSecurityEvent(eventType, metadata).catch(() => {});
  }
}

// 15-minute inactivity auto-logout controller (active ONLY while signed in)
const sessionWarningToast = document.getElementById('sessionWarningToast');
const sessionWarningCountdown = document.getElementById('sessionWarningCountdown');
const inactivityTimer = createInactivityTimer({
  onWarning(secs) {
    if (sessionWarningCountdown) sessionWarningCountdown.textContent = `Auto sign-out in ${secs}s due to inactivity.`;
    sessionWarningToast?.classList.remove('hidden');
  },
  onWarningTick(secs) {
    if (sessionWarningCountdown) sessionWarningCountdown.textContent = `Auto sign-out in ${secs}s due to inactivity.`;
  },
  onClearWarning() {
    sessionWarningToast?.classList.add('hidden');
  },
  async onTimeout() {
    await handleSignOut('session_timeout_logout');
    showToastNotice(document.getElementById('authFeedbackBox'), 'Signed out automatically after 15 minutes of inactivity.', 'alert-warn');
  }
});

function syncAuthUI() {
  const authBtn = document.getElementById('authModalBtn');
  const signedOutPanel = document.getElementById('authSignedOutPanel');
  const signedInPanel = document.getElementById('authSignedInPanel');
  const configNotice = document.getElementById('authConfigNotice');
  const userSummary = document.getElementById('authUserSummary');
  const privacyStatus = document.getElementById('privacySessionStatus');
  const privacyLastLogin = document.getElementById('privacyLastLogin');
  const configured = isSupabaseConfigured();

  configNotice?.classList.toggle('hidden', configured);

  if (currentSession?.user) {
    const email = sanitizeText(currentSession.user.email || 'Signed-in User', 120);
    if (authBtn) authBtn.textContent = 'Account';
    signedOutPanel?.classList.add('hidden');
    signedInPanel?.classList.remove('hidden');
    if (userSummary) userSummary.textContent = `Signed in as ${email}. Cloud itineraries are protected by PostgreSQL RLS.`;
    if (privacyStatus) privacyStatus.textContent = `Signed in (${email})`;
    const loginTime = currentSession.user.last_sign_in_at || appState.profile.lastLoginAt;
    if (privacyLastLogin) privacyLastLogin.textContent = loginTime ? new Date(loginTime).toLocaleString('en-IN') : 'Active session';
    inactivityTimer.start();
  } else {
    if (authBtn) authBtn.textContent = 'Sign In';
    signedOutPanel?.classList.remove('hidden');
    signedInPanel?.classList.add('hidden');
    if (privacyStatus) privacyStatus.textContent = 'Guest Mode (Local Browser Only)';
    if (privacyLastLogin) {
      privacyLastLogin.textContent = appState.profile.lastLoginAt
        ? `Last local save: ${new Date(appState.profile.lastLoginAt).toLocaleString('en-IN')}`
        : 'Local session — no cloud login';
    }
    inactivityTimer.stop();
  }
}

async function refreshCloudTrips() {
  if (!currentSession?.user) {
    cloudTrips = [];
    renderSavedTrips();
    return;
  }
  try {
    cloudTrips = await fetchCloudItineraries();
    renderSavedTrips();
  } catch {
    cloudTrips = [];
  }
}

async function handleSignOut(reason = 'user_sign_out') {
  recordAudit(reason, {});
  try {
    await signOutSession();
  } catch {
    // ignore sign-out transport errors
  }
  currentSession = null;
  cloudTrips = [];
  inactivityTimer.stop();
  syncAuthUI();
  renderSavedTrips();
}

async function renderAuditLogsList() {
  const listEl = document.getElementById('privacyAuditList');
  if (!listEl) return;
  let rows = appState.localAuditLogs || [];
  if (currentSession?.user) {
    try {
      const cloudLogs = await fetchSecurityAuditLogs(15);
      if (cloudLogs.length) rows = cloudLogs;
    } catch {
      // fall back to local audit entries
    }
  }
  listEl.innerHTML = '';
  if (!rows.length) {
    const empty = document.createElement('div');
    empty.className = 'temple-meta';
    empty.textContent = 'No recent activity logged yet.';
    listEl.appendChild(empty);
    return;
  }
  rows.forEach((row) => {
    const item = document.createElement('div');
    item.className = 'audit-log-row';
    const label = document.createElement('strong');
    label.textContent = sanitizeText(String(row.event_type || 'event').replace(/_/g, ' '), 80);
    const ts = document.createElement('span');
    ts.className = 'temple-meta';
    ts.textContent = row.created_at ? new Date(row.created_at).toLocaleString('en-IN') : '';
    item.appendChild(label);
    item.appendChild(ts);
    listEl.appendChild(item);
  });
}

function renderSavedTrips() {
  const prof = appState.profile;
  els.profileNameInput.value = prof.name || '';
  els.profileCitySelect.value = prof.homeCityId || 'hyderabad';
  els.travelerBtn.textContent = prof.name ? `Traveler: ${prof.name}` : 'Guest Mode';

  const localItems = appState.savedTrips.map((tr) => ({ ...tr, source: 'local' }));
  const cloudItems = cloudTrips
    .filter((c) => !localItems.some((l) => l.title === c.title))
    .map((c) => ({
      id: c.id,
      cloudId: c.id,
      source: 'cloud',
      title: c.title,
      totalInr: c.travel_dates?.totalInr || 0,
      totalDistanceKm: c.travel_dates?.totalDistanceKm || 0,
      templeIds: Array.isArray(c.temples_json) ? c.temples_json : [],
      input: {
        originId: c.travel_dates?.originId || 'hyderabad',
        startDate: c.travel_dates?.startDate || '2027-01-20',
        days: c.travel_dates?.days || 3,
        adults: 2,
        seniors: 0,
        children: 0,
        totalPilgrims: c.travel_dates?.totalPilgrims || 2,
        budgetInr: c.travel_dates?.totalInr || 25000,
        preferredSlot: 'morning',
        wheelchairNeeded: false
      }
    }));
  const allTrips = [...localItems, ...cloudItems];

  if (!allTrips.length) {
    els.savedTripsList.innerHTML = '<div class="temple-meta">No trips saved yet. Click "Save Trip Locally" on the Trip Planner tab to keep an itinerary here.</div>';
    return;
  }

  els.savedTripsList.innerHTML = allTrips
    .map(
      (tr) => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid var(--border); flex-wrap:wrap;">
      <div>
        <strong>${esc(tr.title)}</strong>
        <span class="badge ${tr.source === 'cloud' ? 'badge-safe' : 'badge-low'}" style="margin-left:6px;">${tr.source === 'cloud' ? 'Cloud RLS' : 'Local'}</span>
        <div class="temple-meta">Est. ${fmtInr(tr.totalInr)} · ${tr.totalDistanceKm} km · ${tr.input.totalPilgrims} pilgrims · Start ${esc(tr.input.startDate)}</div>
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn btn-sm btn-primary load-trip-btn" data-id="${esc(tr.id)}" data-src="${esc(tr.source)}">Load Plan</button>
        <button type="button" class="btn btn-sm delete-trip-btn" data-id="${esc(tr.id)}" data-src="${esc(tr.source)}">Delete</button>
      </div>
    </div>
  `
    )
    .join('');

  els.savedTripsList.querySelectorAll('.load-trip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = allTrips.find((x) => x.id === btn.dataset.id && x.source === btn.dataset.src);
      if (!rec) return;
      selectedPlannerTempleIds = rec.templeIds.length ? [...rec.templeIds] : ['ttd'];
      els.plannerOriginSelect.value = rec.input.originId;
      els.plannerStartDate.value = rec.input.startDate;
      els.plannerDays.value = rec.input.days;
      els.plannerAdults.value = rec.input.adults;
      els.plannerSeniors.value = rec.input.seniors;
      els.plannerChildren.value = rec.input.children;
      els.plannerBudget.value = rec.input.budgetInr;
      els.plannerSlot.value = rec.input.preferredSlot;
      els.plannerWheelchair.value = rec.input.wheelchairNeeded ? 'yes' : 'no';
      renderTemplePills();
      runPlannerFromControls();
      switchTab('planner');
    });
  });

  els.savedTripsList.querySelectorAll('.delete-trip-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (btn.dataset.src === 'cloud') {
        try {
          await deleteCloudItinerary(btn.dataset.id);
          cloudTrips = cloudTrips.filter((c) => c.id !== btn.dataset.id);
        } catch {
          // ignore if unauthorized / offline
        }
      } else {
        appState = deleteTripRecord(appState, btn.dataset.id);
      }
      recordAudit('itinerary_deleted', { source: btn.dataset.src });
      renderSavedTrips();
    });
  });
}

// Event Wiring
els.tabBtns.forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
els.toolBtns.forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
els.langBtns.forEach((b) => b.addEventListener('click', () => applyLanguage(b.dataset.lang)));
els.travelerBtn.addEventListener('click', () => switchTab('trips'));
window.addEventListener('hashchange', () => switchTab(readTabFromHash(), { syncHash: false }));

// Auth & Privacy Modal Controls
const authModal = document.getElementById('authModal');
const privacyModal = document.getElementById('privacyModal');
const authFeedbackBox = document.getElementById('authFeedbackBox');
const privacyStatusMsg = document.getElementById('privacyStatusMsg');
const deleteConfirmBox = document.getElementById('deleteConfirmBox');

document.getElementById('authModalBtn')?.addEventListener('click', () => {
  authFeedbackBox?.classList.add('hidden');
  syncAuthUI();
  authModal?.classList.remove('hidden');
});
document.getElementById('closeAuthModalBtn')?.addEventListener('click', () => authModal?.classList.add('hidden'));
document.getElementById('continueGuestBtn')?.addEventListener('click', () => authModal?.classList.add('hidden'));
authModal?.addEventListener('click', (e) => {
  if (e.target === authModal) authModal.classList.add('hidden');
});

document.getElementById('googleSignInBtn')?.addEventListener('click', async () => {
  try {
    await signInWithGoogle();
  } catch (err) {
    showToastNotice(authFeedbackBox, err.message || 'Google Sign-In unavailable.', 'alert-warn');
  }
});

document.getElementById('sendOtpBtn')?.addEventListener('click', async () => {
  const email = sanitizeText(document.getElementById('authEmailInput')?.value || '', 160);
  try {
    await signInWithEmailOtp(email);
    document.getElementById('otpVerifyGroup')?.classList.remove('hidden');
    showToastNotice(authFeedbackBox, 'OTP code / magic link sent to your email.', 'alert-safe');
  } catch (err) {
    showToastNotice(authFeedbackBox, err.message || 'Could not send OTP.', 'alert-warn');
  }
});

document.getElementById('verifyOtpBtn')?.addEventListener('click', async () => {
  const email = sanitizeText(document.getElementById('authEmailInput')?.value || '', 160);
  const token = sanitizeText(document.getElementById('authOtpInput')?.value || '', 12);
  try {
    const { data, error } = await verifyEmailOtp(email, token);
    if (error) throw error;
    currentSession = data?.session || (await getCurrentSession());
    appState = updateProfileInfo(appState, { lastLoginAt: new Date().toISOString() });
    recordAudit('otp_sign_in', { provider: 'email_otp' });
    syncAuthUI();
    await refreshCloudTrips();
    showToastNotice(authFeedbackBox, 'Signed in securely. Cloud sync enabled.', 'alert-safe');
  } catch (err) {
    showToastNotice(authFeedbackBox, err.message || 'Invalid OTP code.', 'alert-risk');
  }
});

document.getElementById('signOutBtn')?.addEventListener('click', () => handleSignOut('user_sign_out'));
document.getElementById('staySignedInBtn')?.addEventListener('click', () => inactivityTimer.reset());
document.getElementById('toastSignOutBtn')?.addEventListener('click', () => handleSignOut('user_sign_out'));

document.getElementById('privacyModalBtn')?.addEventListener('click', async () => {
  deleteConfirmBox?.classList.add('hidden');
  privacyStatusMsg?.classList.add('hidden');
  syncAuthUI();
  await renderAuditLogsList();
  privacyModal?.classList.remove('hidden');
});
document.getElementById('closePrivacyModalBtn')?.addEventListener('click', () => privacyModal?.classList.add('hidden'));
privacyModal?.addEventListener('click', (e) => {
  if (e.target === privacyModal) privacyModal.classList.add('hidden');
});

document.getElementById('deleteAllDataBtn')?.addEventListener('click', () => {
  deleteConfirmBox?.classList.remove('hidden');
});
document.getElementById('cancelDeleteDataBtn')?.addEventListener('click', () => {
  deleteConfirmBox?.classList.add('hidden');
});
document.getElementById('confirmDeleteDataBtn')?.addEventListener('click', async () => {
  try {
    if (currentSession?.user) {
      await deleteAllCloudUserData();
      await signOutSession().catch(() => {});
    }
    currentSession = null;
    cloudTrips = [];
    appState = clearAllLocalData();
    inactivityTimer.stop();
    syncAuthUI();
    renderSavedTrips();
    await renderAuditLogsList();
    deleteConfirmBox?.classList.add('hidden');
    showToastNotice(privacyStatusMsg, 'All cloud itineraries, audit logs, and local browser data have been permanently deleted.', 'alert-safe');
  } catch (err) {
    showToastNotice(privacyStatusMsg, err.message || 'Data deletion encountered an error.', 'alert-risk');
  }
});

// Darshan, Trains & Buses filter listeners (client-side throttled against spam)
els.darshanTempleSelect.addEventListener('change', () => {
  transitThrottle.run(() => {
    syncSiteTheme(els.darshanTempleSelect.value);
    renderDarshanView();
  });
});
els.darshanDateInput.addEventListener('change', () => transitThrottle.run(renderDarshanView));

[els.trainOriginSelect, els.trainTempleSelect, els.trainDateInput, els.trainQuotaSelect].forEach((ctrl) => {
  ctrl.addEventListener('change', () => {
    transitThrottle.run(() => {
      if (ctrl === els.trainTempleSelect) syncSiteTheme(els.trainTempleSelect.value);
      renderTrainsView();
    });
  });
});

[els.busOriginSelect, els.busTempleSelect, els.busDateInput, els.busTypeSelect].forEach((ctrl) => {
  ctrl.addEventListener('change', () => {
    transitThrottle.run(() => {
      if (ctrl === els.busTempleSelect) syncSiteTheme(els.busTempleSelect.value);
      renderBusesView();
    });
  });
});

document.querySelectorAll('.sample-prompt-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    els.nlPromptInput.value = sanitizeText(chip.dataset.prompt, 500);
    els.nlPlanBtn.click();
  });
});

els.nlPlanBtn.addEventListener('click', () => {
  const exec = plannerThrottle.run(() => {
    const cleanPrompt = sanitizeText(els.nlPromptInput.value, 500);
    els.nlPromptInput.value = cleanPrompt;
    const parsed = parseNaturalPilgrimagePrompt(cleanPrompt);
    selectedPlannerTempleIds = parsed.templeIds;
    els.plannerOriginSelect.value = parsed.originId;
    els.plannerDays.value = parsed.days;
    els.plannerAdults.value = parsed.adults;
    els.plannerSeniors.value = parsed.seniors;
    els.plannerChildren.value = parsed.children;
    els.plannerBudget.value = parsed.budgetInr;
    els.plannerSlot.value = parsed.preferredSlot;
    els.plannerWheelchair.value = parsed.wheelchairNeeded ? 'yes' : 'no';
    renderTemplePills();
    runPlannerFromControls();
  });
  if (exec.throttled) {
    const tip = document.getElementById('printStatusTip');
    if (tip) {
      tip.textContent = 'Please wait a moment before submitting again.';
      tip.classList.remove('hidden');
    }
  }
});

els.templeSelectionPills.addEventListener('click', (e) => {
  const id = e.target?.dataset?.templeId;
  if (!id) return;
  let focusId = id;
  if (selectedPlannerTempleIds.includes(id)) {
    if (selectedPlannerTempleIds.length > 1) {
      selectedPlannerTempleIds = selectedPlannerTempleIds.filter((x) => x !== id);
    }
    focusId = selectedPlannerTempleIds[selectedPlannerTempleIds.length - 1];
  } else {
    selectedPlannerTempleIds.push(id);
  }
  renderTemplePills();
  syncSiteTheme(focusId);
  renderPlanner3dView(focusId);
});

els.routeTemplePills.addEventListener('click', (e) => {
  const id = e.target?.dataset?.routeTemple;
  if (!id) return;
  if (selectedRouteTempleIds.includes(id)) {
    if (selectedRouteTempleIds.length > 1) {
      selectedRouteTempleIds = selectedRouteTempleIds.filter((x) => x !== id);
    }
  } else {
    selectedRouteTempleIds.push(id);
  }
  renderTemplePills();
});

els.generatePlanBtn.addEventListener('click', () => plannerThrottle.run(runPlannerFromControls));
els.optimizeRouteBtn.addEventListener('click', () => transitThrottle.run(runRouteOptimizer));
els.printItineraryBtn.addEventListener('click', () => {
  const tip = document.getElementById('printStatusTip');
  if (tip) {
    tip.textContent = 'Print view ready — choose "Save as PDF" in your browser print dialog.';
    tip.classList.remove('hidden');
  }
  window.print();
});
els.readItineraryBtn.addEventListener('click', () => speakText(buildSpokenItinerarySummary(currentPlan, currentLang)));

els.saveTripBtn.addEventListener('click', async () => {
  if (!currentPlan) return;
  appState = saveTripRecord(appState, currentPlan);
  const newest = appState.savedTrips[0];
  recordAudit('itinerary_saved', { title: newest?.title || 'Trip', storage: currentSession?.user ? 'cloud_and_local' : 'local' });

  const tip = document.getElementById('printStatusTip');
  if (currentSession?.user && newest) {
    try {
      await upsertCloudItinerary(newest);
      await refreshCloudTrips();
      if (tip) {
        tip.textContent = 'Saved locally and synced securely to your Supabase account.';
        tip.classList.remove('hidden');
      }
    } catch (err) {
      if (tip) {
        tip.textContent = err?.code === 'SENSITIVE_ID_BLOCKED'
          ? err.message
          : 'Saved locally (cloud sync skipped — offline or unavailable).';
        tip.classList.remove('hidden');
      }
    }
  }

  renderSavedTrips();
  const prev = I18N_STRINGS[currentLang].saveTripBtn;
  setControlLabel(els.saveTripBtn, 'Trip Saved');
  setTimeout(() => {
    setControlLabel(els.saveTripBtn, I18N_STRINGS[currentLang].saveTripBtn || prev);
  }, 1800);
});

els.themeModeToggleBtn?.addEventListener('click', () => {
  const nextScheme = currentColorScheme === 'dark' ? 'light' : 'dark';
  appState = updateProfileInfo(appState, { colorScheme: nextScheme });
  syncColorSchemeUI(nextScheme);
  syncSiteTheme(activeThemeTempleId);
  renderPlanner3dView(activeThemeTempleId);
});

// Leading-edge render + trailing debounce so fast typing stays smooth without delaying single-change checks
els.dirSearchInput.addEventListener('input', () => {
  const now = Date.now();
  if (now - dirLastRunAt >= 120) {
    dirLastRunAt = now;
    renderDirectory();
  } else {
    dirBurstDebounce();
  }
});
els.dirCircuitFilter.addEventListener('change', renderDirectory);
els.dirExtensionOnly.addEventListener('change', renderDirectory);

els.ragAskBtn.addEventListener('click', runRagQuery);
els.ragQuestionInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') runRagQuery();
});
document.querySelectorAll('.rag-sample-chip').forEach((c) => {
  c.addEventListener('click', () => {
    els.ragQuestionInput.value = sanitizeText(c.dataset.q, 320);
    runRagQuery();
  });
});
els.ragSpeakAnswerBtn.addEventListener('click', () => speakText(buildSpokenAnswer(lastRagResult, currentLang)));
els.ragVoiceAskBtn.addEventListener('click', () => startVoiceQuestion(els.ragQuestionInput, () => runRagQuery()));

els.voiceDockMicBtn.addEventListener('click', () => {
  switchTab('shield');
  startVoiceQuestion(els.ragQuestionInput, () => {
    runRagQuery();
    speakText(buildSpokenAnswer(lastRagResult, currentLang));
  });
});
els.voiceDockStopBtn.addEventListener('click', () => {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  els.voiceDockStopBtn.classList.add('hidden');
});

els.verifyLinkBtn.addEventListener('click', runScamVerify);
document.querySelectorAll('.scam-sample-chip').forEach((c) => {
  c.addEventListener('click', () => {
    els.scamUrlInput.value = sanitizeText(c.dataset.url, 320);
    runScamVerify();
  });
});

els.saveProfileBtn.addEventListener('click', () => {
  const cleanName = sanitizeText(els.profileNameInput.value, 80);
  const cityId = els.profileCitySelect.value;
  appState = updateProfileInfo(appState, {
    mode: cleanName ? 'profile' : 'guest',
    name: cleanName,
    homeCityId: cityId,
    lastLoginAt: new Date().toISOString()
  });
  recordAudit('profile_updated', { homeCityId: cityId });
  els.plannerOriginSelect.value = cityId;
  els.routeOriginSelect.value = cityId;
  els.trainOriginSelect.value = cityId;
  els.busOriginSelect.value = cityId;
  renderTrainsView();
  renderBusesView();
  renderSavedTrips();
  const prevText = els.saveProfileBtn.textContent.trim();
  setControlLabel(els.saveProfileBtn, 'Profile Saved');
  const statusEl = document.getElementById('profileSaveStatus');
  if (statusEl) {
    statusEl.textContent = cleanName
      ? `Saved locally for "${cleanName}" (${els.profileCitySelect.options[els.profileCitySelect.selectedIndex]?.text || cityId}).`
      : 'Updated default Guest profile settings.';
    statusEl.classList.remove('hidden');
  }
  setTimeout(() => {
    setControlLabel(els.saveProfileBtn, prevText === 'Profile Saved' ? 'Save Profile' : prevText);
  }, 1800);
});

els.exportDataBtn.addEventListener('click', () => {
  const blob = new Blob([exportStateBackupJson(appState)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `pilgrimmate-trips-backup.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});

els.importDataInput.addEventListener('change', async () => {
  const file = els.importDataInput.files?.[0];
  if (!file) return;
  try {
    appState = importStateBackupJson(await file.text());
    recordAudit('backup_imported', { tripsCount: appState.savedTrips.length });
    renderSavedTrips();
  } catch (err) {
    showToastNotice(document.getElementById('profileSaveStatus'), err.message || 'Invalid backup file.', 'alert-risk');
  }
});

els.closeTempleModalBtn.addEventListener('click', () => {
  activeModal3d?.destroy();
  els.templeDetailModal.classList.add('hidden');
});
els.templeDetailModal.addEventListener('click', (e) => {
  if (e.target === els.templeDetailModal) {
    activeModal3d?.destroy();
    els.templeDetailModal.classList.add('hidden');
  }
});

async function initOptionalSupabase() {
  if (!isSupabaseConfigured()) {
    syncAuthUI();
    return;
  }
  try {
    const client = await getSupabaseClient();
    currentSession = await getCurrentSession({ client });
    syncAuthUI();
    if (currentSession?.user) {
      await refreshCloudTrips();
    }
    client?.auth?.onAuthStateChange((_event, session) => {
      currentSession = session || null;
      syncAuthUI();
      if (currentSession?.user) {
        refreshCloudTrips();
      } else {
        cloudTrips = [];
        renderSavedTrips();
      }
    });
  } catch {
    syncAuthUI();
  }
}

// Boot Application
syncColorSchemeUI(currentColorScheme);
populateOriginSelects();
applyLanguage(currentLang);
renderTemplePills();
renderDirectory();
renderReplannerButtons();
runPlannerFromControls();
runRagQuery();
renderSavedTrips();
switchTab(readTabFromHash(), { syncHash: true });
initOptionalSupabase();
