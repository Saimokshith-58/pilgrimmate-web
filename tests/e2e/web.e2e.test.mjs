import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const ROOT_DIR = path.resolve(import.meta.dirname, '../..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json'
};

function startStaticServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = new URL(req.url, 'http://127.0.0.1').pathname;
      const cleanPath = reqPath === '/' ? '/index.html' : reqPath;
      const absPath = path.resolve(ROOT_DIR, `.${cleanPath}`);
      if (!absPath.startsWith(ROOT_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const data = await fs.readFile(absPath);
      const ext = path.extname(absPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function runE2E() {
  const { server, url } = await startStaticServer();
  const browser = await chromium.launch({ channel: 'chromium', headless: true, args: ['--no-sandbox'] });
  const pageErrors = [];
  const consoleErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1366, height: 860 } });
    const page = await context.newPage();
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto(url, { waitUntil: 'networkidle' });

    // 1. Verify Strictly 5 Primary Tabs, Grounded Theme Tokens, Single Visible Section & Hash Sync
    const navMeta = await page.evaluate(() => ({
      tabIds: Array.from(document.querySelectorAll('nav.workspace-tabs .tab-btn')).map((b) => b.id),
      visibleSections: Array.from(document.querySelectorAll('main > section')).filter((s) => !s.classList.contains('hidden')).map((s) => s.id),
      hash: window.location.hash
    }));
    assert.deepEqual(navMeta.tabIds, ['tabBtnPlanner', 'tabBtnDarshan', 'tabBtnTrains', 'tabBtnBuses', 'tabBtnDirectory']);
    assert.deepEqual(navMeta.visibleSections, ['viewPlanner']);
    assert.equal(navMeta.hash, '#planner');

    const lightTokens = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      return {
        theme: document.documentElement.dataset.theme,
        bg: s.getPropertyValue('--bg').trim().toUpperCase(),
        terracotta: s.getPropertyValue('--terracotta').trim().toUpperCase(),
        gold: s.getPropertyValue('--gold').trim().toUpperCase()
      };
    });
    assert.equal(lightTokens.theme, 'light');
    assert.equal(lightTokens.bg, '#FAF6F0');
    assert.equal(lightTokens.terracotta, '#C85A17');
    assert.equal(lightTokens.gold, '#D4A359');

    const h1Text = await page.textContent('#heroTitle');
    assert.ok(h1Text.includes('Plan every darshan'));
    const imgLoaded = await page.evaluate(() => {
      const img = document.querySelector('.hero-art img');
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    assert.equal(imgLoaded, true, 'Generated hero backdrop image must load cleanly');
    await page.waitForSelector('.hero-floating-bar');
    await page.waitForSelector('#planner3dCanvas');

    // Verify choosing a temple dynamically updates the WHOLE background scene, hero illustration, & theme palette + 3D map
    const initialBg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
    const initialBackdropSrc = await page.getAttribute('#templeBackdropImg', 'src');
    assert.match(initialBackdropSrc, /bg-tirumala\.jpg/);
    await page.click('[data-temple-id="sabarimala"]');
    const sabarimalaBg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
    const sabBackdropSrc = await page.getAttribute('#templeBackdropImg', 'src');
    assert.notEqual(sabarimalaBg, initialBg);
    assert.match(sabBackdropSrc, /bg-sabarimala\.jpg/);
    await page.waitForFunction(() => {
      const el = document.getElementById('templeBackdropImg');
      return el && el.complete && el.naturalWidth > 0;
    });
    assert.match(await page.getAttribute('#heroThemeImg', 'src'), /bg-sabarimala\.jpg/);
    assert.match(await page.textContent('#activeTempleThemeLabel'), /Sabarimala|Western Ghats/i);
    await page.click('#planner3dZoomInBtn');
    await page.click('#planner3dMount .t3d-layer-chip[data-cat="access"]');

    // Verify Evening / Darshan dark mode toggle
    await page.click('#themeModeToggleBtn');
    const darkState = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().toUpperCase(),
      label: document.getElementById('themeToggleLabel')?.textContent?.trim(),
      backdropSrc: document.getElementById('templeBackdropImg')?.getAttribute('src')
    }));
    assert.equal(darkState.theme, 'dark');
    assert.equal(darkState.bg, '#111827');
    assert.equal(darkState.label, 'Day');
    assert.match(darkState.backdropSrc, /bg-sabarimala\.jpg/, 'Dark mode must preserve selected temple scenic backdrop');

    // Toggle back to light for standard checks
    await page.click('#themeModeToggleBtn');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');

    // 1b. Verify Darshan & Crowd Tab (#darshan)
    await page.click('#tabBtnDarshan');
    await page.waitForSelector('#viewDarshan:not(.hidden)');
    assert.equal(await page.evaluate(() => window.location.hash), '#darshan');
    assert.deepEqual(
      await page.evaluate(() => Array.from(document.querySelectorAll('main > section')).filter((s) => !s.classList.contains('hidden')).map((s) => s.id)),
      ['viewDarshan']
    );
    await page.selectOption('#darshanTempleSelect', 'ttd');
    await page.waitForSelector('#viewDarshan .crowd-svg-chart');
    assert.match(await page.textContent('#darshanContent'), /Special Entry Darshan/);
    assert.match(await page.textContent('#darshanContent'), /Quota Booking Windows/);

    // 1c. Verify Trains Tab (#trains) + Quota Filter + IRCTC Link
    await page.click('#tabBtnTrains');
    await page.waitForSelector('#viewTrains:not(.hidden)');
    assert.equal(await page.evaluate(() => window.location.hash), '#trains');
    await page.selectOption('#trainOriginSelect', 'hyderabad');
    await page.selectOption('#trainTempleSelect', 'ttd');
    await page.selectOption('#trainQuotaSelect', 'TQ');
    const trainsText = await page.textContent('#trainsContent');
    assert.match(trainsText, /TPTY/);
    assert.match(trainsText, /Narayanadri/);
    assert.match(trainsText, /TQ OPENS D-1|AVL|RAC|WL/);
    assert.match(trainsText, /Check Live Availability on IRCTC/);

    // 1d. Verify Buses Tab (#buses) + Govt RTC + Ghat Shuttle
    await page.click('#tabBtnBuses');
    await page.waitForSelector('#viewBuses:not(.hidden)');
    assert.equal(await page.evaluate(() => window.location.hash), '#buses');
    await page.selectOption('#busOriginSelect', 'hyderabad');
    await page.selectOption('#busTempleSelect', 'ttd');
    await page.selectOption('#busTypeSelect', 'Volvo AC');
    const busesText = await page.textContent('#busesContent');
    assert.match(busesText, /TGSRTC/);
    assert.match(busesText, /Last-Mile Hill & Ghat Shuttle/);
    assert.match(busesText, /Check on RedBus/);

    // 2. Return to Trip Planner (#planner) & Test Natural-Language AI Multi-Temple Prompt + Senior Access
    await page.click('#tabBtnPlanner');
    await page.waitForSelector('#viewPlanner:not(.hidden)');
    assert.equal(await page.evaluate(() => window.location.hash), '#planner');
    await page.fill('#nlPromptInput', '4 members from Hyderabad visiting Tirupati, Srisailam, and Yadadri in 5 days with 2 senior citizens, budget ₹42,000');
    await page.click('#nlPlanBtn');
    const outText = await page.textContent('#planOutputSection');
    assert.match(outText, /7-Category Pilgrimage Plan/);
    assert.match(outText, /Srisailam/);
    assert.match(outText, /Economy Dharma Yatra/);
    assert.match(outText, /Senior-Comfort Plan/);
    await page.waitForSelector('#planner3dCanvas');

    // 3. Test 18 Temples Directory (#directory) & 3D Rules Modal
    await page.click('#tabBtnDirectory');
    await page.waitForSelector('#viewDirectory:not(.hidden)');
    assert.equal(await page.evaluate(() => window.location.hash), '#directory');
    const cardCount = await page.locator('.temple-card').count();
    assert.equal(cardCount, 18);

    await page.fill('#dirSearchInput', 'Yadadri');
    assert.equal(await page.locator('.temple-card').count(), 1);
    await page.click('.dir-inspect-btn');
    await page.waitForSelector('#templeDetailModal:not(.hidden)');
    assert.match(await page.textContent('#templeDetailTitle'), /Yadadri/);
    await page.waitForSelector('#modal3dCanvas');
    await page.click('#closeTempleModalBtn');
    await page.waitForSelector('#templeDetailModal', { state: 'hidden' });

    // 4. Test Secondary Tool: Multi-Temple Route Optimizer & Dynamic Trip Re-Planner
    await page.click('#tabBtnRoute');
    await page.waitForSelector('#viewRoute:not(.hidden)');
    assert.equal(await page.inputValue('#routeOriginSelect'), 'hyderabad');
    await page.click('#optimizeRouteBtn');
    await page.waitForSelector('.route-svg-map');
    const routeTxt = await page.textContent('#routeResults');
    assert.match(routeTxt, /Optimal Sequence/);

    await page.click('.replan-chip[data-scenario="budget_cut_20"]');
    const replanTxt = await page.textContent('#replanResults');
    assert.match(replanTxt, /Devasthanam/);

    // 5. Test Secondary Tool: RAG Rules Q&A & Scam Shield
    await page.click('#tabBtnShield');
    await page.waitForSelector('#viewShield:not(.hidden)');
    await page.fill('#ragQuestionInput', 'Can I enter Rameswaram sanctum in wet clothes?');
    await page.click('#ragAskBtn');
    assert.match(await page.textContent('#ragAnswerBox'), /Rameswaram/);

    await page.fill('#scamUrlInput', 'https://ttd-vip-confirm-booking.com/darshan');
    await page.click('#verifyLinkBtn');
    const scamBad = await page.textContent('#scamResultBox');
    assert.match(scamBad, /High Risk/);
    assert.match(scamBad, /Verified Tirupati \(TTD\) Portal/);

    await page.fill('#scamUrlInput', 'https://ttdevasthanams.ap.gov.in/');
    await page.click('#verifyLinkBtn');
    assert.match(await page.textContent('#scamResultBox'), /Verified Official/);

    // 6. Test Multilingual Switching (Telugu & Hindi), Profile Save Feedback, Dark Mode & Deep-Link Hash Reload
    await page.click('#langTeBtn');
    assert.match(await page.textContent('#tabBtnPlanner'), /యాత్ర/);
    assert.match(await page.textContent('#tabBtnTrains'), /రైళ్లు/);
    assert.match(await page.textContent('#tabBtnBuses'), /బస్సులు/);
    assert.match(await page.textContent('#nlPlanBtn'), /AI తో/);
    await page.click('#langHiBtn');
    assert.match(await page.textContent('#tabBtnPlanner'), /यात्रा/);
    assert.match(await page.textContent('#tabBtnDarshan'), /दर्शन/);
    await page.click('#langEnBtn');

    await page.click('#tabBtnPlanner');
    await page.click('#saveTripBtn');
    await page.click('#tabBtnTrips');
    assert.match(await page.textContent('#savedTripsList'), /Tirupati/);

    await page.fill('#profileNameInput', 'Sharma Family');
    await page.selectOption('#profileCitySelect', 'chennai');
    await page.click('#saveProfileBtn');
    await page.waitForSelector('#profileSaveStatus:not(.hidden)');
    assert.match(await page.textContent('#profileSaveStatus'), /Sharma Family/);
    assert.equal(await page.inputValue('#routeOriginSelect'), 'chennai');

    // Persist Evening / Darshan dark mode across reload
    await page.click('#themeModeToggleBtn');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');

    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark', 'Dark mode must persist after reload');
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().toUpperCase()), '#111827');
    await page.waitForSelector('#viewTrips:not(.hidden)');
    assert.match(await page.textContent('#travelerBtn'), /Sharma Family/);
    assert.match(await page.textContent('#savedTripsList'), /Tirupati/);

    // Verify direct hash deep-link (#buses)
    await page.goto(`${url}/#buses`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#viewBuses:not(.hidden)');
    assert.deepEqual(
      await page.evaluate(() => Array.from(document.querySelectorAll('main > section')).filter((s) => !s.classList.contains('hidden')).map((s) => s.id)),
      ['viewBuses']
    );

    // 7. Mobile Viewport Overflow, Fixed Bottom Tab Bar & Voice Dock Clearance Check
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileNav = await page.evaluate(() => {
      const nav = document.querySelector('.workspace-tabs');
      const dock = document.querySelector('.voice-dock');
      const navRect = nav.getBoundingClientRect();
      const dockRect = dock.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
        position: getComputedStyle(nav).position,
        bottomGap: Math.abs(window.innerHeight - navRect.bottom),
        dockOverlap: dockRect.bottom > navRect.top
      };
    });
    assert.equal(mobileNav.overflow, false, 'Mobile viewport should not cause horizontal scroll overflow');
    assert.equal(mobileNav.position, 'fixed', 'Mobile navigation should use a fixed bottom tab bar');
    assert.ok(mobileNav.bottomGap <= 2, `Bottom tab bar should sit flush at viewport bottom (gap=${mobileNav.bottomGap}px)`);
    assert.equal(mobileNav.dockOverlap, false, 'Floating voice dock must clear the mobile bottom tab bar without overlapping');

    // Switch back to light to verify no errors toggling both ways
    await page.click('#themeModeToggleBtn');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');

    // 8. Verify Auth Modal (Guest Mode) & DPDP Privacy Modal + Delete All My Data flow
    await page.setViewportSize({ width: 1366, height: 860 });
    await page.click('#authModalBtn');
    await page.waitForSelector('#authModal:not(.hidden)');
    assert.match(await page.textContent('#authModal'), /Guest Mode/);
    await page.click('#closeAuthModalBtn');
    await page.waitForSelector('#authModal', { state: 'hidden' });

    await page.click('#privacyModalBtn');
    await page.waitForSelector('#privacyModal:not(.hidden)');
    assert.match(await page.textContent('#privacyModal'), /Zero-Server Government ID Policy/);
    assert.match(await page.textContent('#privacySessionStatus'), /Guest Mode/);
    await page.click('#deleteAllDataBtn');
    await page.waitForSelector('#deleteConfirmBox:not(.hidden)');
    await page.click('#confirmDeleteDataBtn');
    await page.waitForSelector('#privacyStatusMsg:not(.hidden)');
    assert.match(await page.textContent('#privacyStatusMsg'), /permanently deleted/);
    await page.click('#closePrivacyModalBtn');
    await page.waitForSelector('#privacyModal', { state: 'hidden' });

    assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join('; ')}`);
    assert.deepEqual(consoleErrors, [], `Unexpected console errors: ${consoleErrors.join('; ')}`);
    console.log('All PilgrimMate Web Chromium E2E tests PASSED!');
  } finally {
    await browser.close();
    server.close();
  }
}

await runE2E();
