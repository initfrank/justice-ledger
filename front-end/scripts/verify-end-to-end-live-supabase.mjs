#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const commandName = 'verify:end-to-end-live-supabase';
const stageOrder = [
  '/intake submission',
  'reviewer queue visibility',
  'reviewer case detail visibility',
  'moderation/publication persistence',
  '/actores visibility',
  '/actores/:slug visibility',
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontEndRoot = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const playwrightModulePath = pathToFileURL(require.resolve('playwright')).href;
const playwright = await import(playwrightModulePath);
const chromium = playwright.chromium ?? playwright.default?.chromium;
if (!chromium) {
  throw new Error(`Unable to resolve Playwright chromium export from ${playwrightModulePath}.`);
}
const workspaceRoot = path.resolve(frontEndRoot, '..');
const browserStateDir = path.join(workspaceRoot, '.gsd', 'browser-state');
const artifactsRoot = path.join(frontEndRoot, '.artifacts', 'verify-end-to-end-live-supabase');
const runTimestamp = new Date().toISOString().replace(/[:.]/g, '-');
const runArtifactDir = path.join(artifactsRoot, runTimestamp);
const summaryArtifactPath = path.join(runArtifactDir, 'summary.json');
const timelineArtifactPath = path.join(runArtifactDir, 'timeline.log');
const browserStateArtifactPath = path.join(runArtifactDir, 'browser-state.json');
const blockedArtifactPath = path.join(runArtifactDir, 'blocked.json');
const finalScreenshotPath = path.join(runArtifactDir, 'final-page.png');
const publicListScreenshotPath = path.join(runArtifactDir, 'public-list.png');
const publicDetailScreenshotPath = path.join(runArtifactDir, 'public-detail.png');
const tracePath = path.join(runArtifactDir, 'trace.zip');
const dotenvPath = path.join(frontEndRoot, '.env');

const envAliases = {
  supabaseUrl: ['JL_SUPABASE_URL', 'SUPABASE_URL'],
  supabaseAnonKey: ['JL_SUPABASE_ANON_KEY', 'SUPABASE_ANON_KEY'],
  appUrl: ['JL_APP_URL', 'APP_URL', 'E2E_BASE_URL'],
  reviewerState: ['JL_REVIEWER_STATE', 'REVIEWER_SESSION_STATE'],
  reviewerEmail: ['JL_REVIEWER_EMAIL', 'REVIEWER_EMAIL'],
  reviewerPassword: ['JL_REVIEWER_PASSWORD', 'REVIEWER_PASSWORD'],
};

const stageDescriptions = [
  '1. /intake submission persists only through the real Supabase-backed write path.',
  '2. Reviewer queue/detail proves the authenticated reviewer surfaces load the same live report without demo/local fallback.',
  '3. Moderation/publication save confirms live write + reload/readback persistence.',
  '4. /actores and /actores/:slug confirm the published record is visible from the public live-read surfaces.',
];

const timeline = [];
let activeServerProcess = null;
let browser = null;
let context = null;
let page = null;
let traceStarted = false;

function loadDotenvFile(filePath) {
  if (!fileExists(filePath)) {
    return;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    if (typeof process.env[key] === 'string' && process.env[key].trim().length > 0) {
      continue;
    }

    let value = rawValue.trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function readEnv(aliases) {
  for (const key of aliases) {
    const value = process.env[key];
    if (typeof value === 'string' && value.trim().length > 0 && !value.startsWith('YOUR-')) {
      return { key, value: value.trim() };
    }
  }

  return null;
}

function fileExists(filePath) {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}

function ensureDirectory(directoryPath) {
  fs.mkdirSync(directoryPath, { recursive: true });
}

function resolveReviewerStatePath(value) {
  if (!value) {
    return null;
  }

  return path.isAbsolute(value) ? value : path.resolve(workspaceRoot, value);
}

function nowIso() {
  return new Date().toISOString();
}

function appendTimeline(type, message, extra = {}) {
  timeline.push({
    at: nowIso(),
    type,
    message,
    ...extra,
  });
}

function logLine(message) {
  console.log(`[${commandName}] ${message}`);
}

function logStep(message, extra = {}) {
  appendTimeline('step', message, extra);
  logLine(message);
}

function logBlock(message, extra = {}) {
  appendTimeline('blocked', message, extra);
  logLine(message);
}

function maskSecret(value) {
  if (!value) {
    return null;
  }

  const trimmed = String(value).trim();
  if (trimmed.length <= 6) {
    return `${trimmed.slice(0, 2)}***`;
  }

  return `${trimmed.slice(0, 3)}***${trimmed.slice(-3)}`;
}

function sanitizeText(value) {
  if (typeof value !== 'string') {
    return value;
  }

  return value
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[redacted-email]')
    .replace(/\+?\d[\d\s().-]{7,}\d/g, '[redacted-phone]');
}

function sanitizeTelemetry(raw) {
  if (!raw || typeof raw !== 'object') {
    return raw;
  }

  const clone = JSON.parse(JSON.stringify(raw));
  if (clone.operatorDiagnostic) {
    clone.operatorDiagnostic = sanitizeText(clone.operatorDiagnostic);
  }
  if (clone.message) {
    clone.message = sanitizeText(clone.message);
  }
  if (clone.operatorDiagnosticMetadata?.redactedCause) {
    clone.operatorDiagnosticMetadata.redactedCause = sanitizeText(clone.operatorDiagnosticMetadata.redactedCause);
  }
  return clone;
}

function persistArtifacts(summary) {
  ensureDirectory(runArtifactDir);
  fs.writeFileSync(timelineArtifactPath, timeline.map((entry) => JSON.stringify(entry)).join('\n') + '\n', 'utf8');
  fs.writeFileSync(summaryArtifactPath, JSON.stringify(summary, null, 2), 'utf8');
}

async function waitForServerReady(url, timeoutMs = 60_000) {
  const startedAt = Date.now();
  let lastError = 'server-not-started';

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url, { redirect: 'manual' });
      if (response.status >= 200 && response.status < 500) {
        return { ok: true, status: response.status };
      }

      lastError = `unexpected-status-${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'unknown-fetch-error';
    }

    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }

  return { ok: false, error: lastError };
}

function selectReviewerState(resolved) {
  const reviewerStatePath = resolveReviewerStatePath(resolved.reviewerState?.value);
  const reviewerStatePresent = reviewerStatePath ? fileExists(reviewerStatePath) : false;
  const savedDefaultStatePath = path.join(browserStateDir, 'default.json');
  const savedReviewerStatePath = path.join(browserStateDir, 'reviewer.json');
  const savedStatePath = reviewerStatePresent
    ? reviewerStatePath
    : fileExists(savedReviewerStatePath)
      ? savedReviewerStatePath
      : fileExists(savedDefaultStatePath)
        ? savedDefaultStatePath
        : null;

  return {
    reviewerStatePath,
    reviewerStatePresent,
    savedDefaultStatePath,
    savedReviewerStatePath,
    savedStatePath,
    savedStatePresent: Boolean(savedStatePath),
    reviewerCredentialsPresent: Boolean(resolved.reviewerEmail && resolved.reviewerPassword),
  };
}

function buildPreflight() {
  const resolved = {
    supabaseUrl: readEnv(envAliases.supabaseUrl),
    supabaseAnonKey: readEnv(envAliases.supabaseAnonKey),
    appUrl: readEnv(envAliases.appUrl),
    reviewerState: readEnv(envAliases.reviewerState),
    reviewerEmail: readEnv(envAliases.reviewerEmail),
    reviewerPassword: readEnv(envAliases.reviewerPassword),
  };

  const reviewerState = selectReviewerState(resolved);
  const blockedReasons = [];

  if (!resolved.supabaseUrl) {
    blockedReasons.push({
      blockingPhase: 'supabase-readiness',
      reason: 'missing-config',
      detail: 'Missing Supabase URL env var. Set one of: JL_SUPABASE_URL or SUPABASE_URL.',
      guidance: 'Provide the project URL for the authoritative Supabase instance used by intake/reviewer/public reads.',
    });
  }

  if (!resolved.supabaseAnonKey) {
    blockedReasons.push({
      blockingPhase: 'supabase-readiness',
      reason: 'missing-config',
      detail: 'Missing Supabase anonymous key env var. Set one of: JL_SUPABASE_ANON_KEY or SUPABASE_ANON_KEY.',
      guidance: 'Provide the live anonymous key outside source control so the no-fallback path can initialize.',
    });
  }

  if (!resolved.appUrl) {
    blockedReasons.push({
      blockingPhase: 'runtime-target',
      reason: 'missing-runtime-url',
      detail: 'Missing app runtime URL. Set one of: JL_APP_URL, APP_URL, or E2E_BASE_URL.',
      guidance: 'Point the harness at the real running app before starting the assembled walkthrough.',
    });
  }

  if (!reviewerState.reviewerStatePresent && !reviewerState.savedStatePresent && !reviewerState.reviewerCredentialsPresent) {
    blockedReasons.push({
      blockingPhase: 'reviewer-auth-session',
      reason: 'missing-reviewer-session',
      detail: 'No reviewer session readiness detected. Provide JL_REVIEWER_STATE/REVIEWER_SESSION_STATE, save browser state under .gsd/browser-state/, or set reviewer credentials env vars.',
      guidance: 'Prime a reviewer-authenticated session before the queue/detail walkthrough so reviewer routes can prove the live loop.',
    });
  }

  return { resolved, reviewerState, blockedReasons };
}

function emitPreflightSummary(preflight) {
  const { resolved, reviewerState, blockedReasons } = preflight;

  logLine('Canonical S05 assembled proof preflight.');
  logLine('Proof stages:');
  for (const stage of stageDescriptions) {
    logLine(`  ${stage}`);
  }
  logLine(`Expected route flow: ${stageOrder.join(' -> ')}`);
  logLine('Truthfulness contract: reuse existing live/blocked telemetry, keep demo/local fallback disabled, and surface explicit blockingPhase-style diagnostics when the live path is not runnable.');
  logLine('Readiness surface:');
  logLine(`  supabaseUrl: ${resolved.supabaseUrl ? `ready (${resolved.supabaseUrl.key})` : 'blocked (missing-config)'}`);
  logLine(`  supabaseAnonKey: ${resolved.supabaseAnonKey ? `ready (${resolved.supabaseAnonKey.key})` : 'blocked (missing-config)'}`);
  logLine(`  runtimeTarget: ${resolved.appUrl ? `ready (${resolved.appUrl.key})` : 'blocked (missing-runtime-url)'}`);

  if (reviewerState.reviewerStatePresent) {
    logLine(`  reviewerSession: ready (${resolved.reviewerState.key} -> ${path.relative(workspaceRoot, reviewerState.reviewerStatePath) || path.basename(reviewerState.reviewerStatePath)})`);
  } else if (reviewerState.savedStatePresent) {
    logLine(`  reviewerSession: ready (saved browser state -> ${path.relative(workspaceRoot, reviewerState.savedStatePath)})`);
  } else if (reviewerState.reviewerCredentialsPresent) {
    logLine(`  reviewerSession: ready (credential bootstrap via ${resolved.reviewerEmail.key} + ${resolved.reviewerPassword.key})`);
  } else {
    logLine('  reviewerSession: blocked (missing-reviewer-session)');
  }

  if (blockedReasons.length) {
    logLine('Assembled live proof blocked before walkthrough start.');
    blockedReasons.forEach((entry, index) => {
      logLine(`  ${index + 1}. blockingPhase=${entry.blockingPhase}; reason=${entry.reason}; detail=${entry.detail}`);
      logLine(`     next-step: ${entry.guidance}`);
    });
    logLine(`Artifacts will be written under ${path.relative(frontEndRoot, runArtifactDir)}.`);
    logLine(`No demo/local fallback was used or implied. Fix the blocked prerequisites above, then rerun ${commandName}.`);
  }
}

async function ensureRuntime(appUrl) {
  const ready = await waitForServerReady(appUrl, 3_000);
  if (ready.ok) {
    logStep(`Runtime target already reachable at ${appUrl} (status ${ready.status}).`, { phase: 'runtime-target' });
    return { startedLocally: false, appUrl };
  }

  logStep(`Runtime target not reachable at ${appUrl}; starting local Angular dev server.`, {
    phase: 'runtime-target',
    error: ready.error,
  });

  const logPath = path.join(runArtifactDir, 'dev-server.log');
  ensureDirectory(runArtifactDir);
  const logStream = fs.createWriteStream(logPath, { flags: 'a' });
  activeServerProcess = spawn('pnpm', ['--dir', 'front-end', 'start', '--host', '127.0.0.1', '--port', '4200'], {
    cwd: workspaceRoot,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
  });
  activeServerProcess.stdout?.pipe(logStream);
  activeServerProcess.stderr?.pipe(logStream);

  const localReady = await waitForServerReady(appUrl, 90_000);
  if (!localReady.ok) {
    throw new Error(`Local dev server did not become ready at ${appUrl}: ${localReady.error}`);
  }

  logStep(`Local Angular dev server is ready at ${appUrl} (status ${localReady.status}).`, { phase: 'runtime-target' });
  return { startedLocally: true, appUrl, logPath };
}

async function createBrowserContext(preflight) {
  browser = await chromium.launch({ headless: true });

  const contextOptions = {};
  if (preflight.reviewerState.savedStatePresent && preflight.reviewerState.savedStatePath) {
    contextOptions.storageState = preflight.reviewerState.savedStatePath;
    logStep(`Loaded reviewer browser state from ${path.relative(workspaceRoot, preflight.reviewerState.savedStatePath)}.`, {
      phase: 'reviewer-auth-session',
    });
  }

  context = await browser.newContext(contextOptions);
  page = await context.newPage();
  await context.tracing.start({ screenshots: true, snapshots: true });
  traceStarted = true;

  page.on('console', (message) => {
    appendTimeline('browser-console', sanitizeText(message.text()), { level: message.type() });
  });

  page.on('pageerror', (error) => {
    appendTimeline('browser-pageerror', sanitizeText(error.message));
  });

  page.on('requestfailed', (request) => {
    appendTimeline('browser-requestfailed', request.url(), { method: request.method(), failure: request.failure()?.errorText });
  });
}

async function captureSignals(selectors) {
  const result = {};

  for (const [key, selector] of Object.entries(selectors)) {
    try {
      const locator = page.locator(selector).first();
      if (await locator.count()) {
        result[key] = sanitizeText((await locator.textContent())?.trim() ?? '');
      } else {
        result[key] = null;
      }
    } catch (error) {
      result[key] = `signal-read-error:${error instanceof Error ? error.message : 'unknown'}`;
    }
  }

  return result;
}

async function readIntakeSuccess() {
  const token = sanitizeText((await page.locator('.token-card strong').textContent())?.trim() ?? '');
  const receivedAt = sanitizeText((await page.locator('.success-panel dd').first().textContent())?.trim() ?? '');
  const successCopy = sanitizeText((await page.locator('.success-panel').textContent()) ?? '');
  return { token, receivedAt, successCopy };
}

async function bootstrapReviewerSessionIfNeeded(preflight, appUrl) {
  if (!preflight.reviewerState.reviewerCredentialsPresent) {
    return false;
  }

  await page.goto(`${appUrl.replace(/\/$/, '')}/dashboard`, { waitUntil: 'networkidle' });

  const url = page.url();
  if (!url.includes('/auth/sign-in')) {
    logStep('Reviewer session already active; credential bootstrap not needed.', { phase: 'reviewer-auth-session' });
    return false;
  }

  logStep(`Reviewer session missing in browser state; attempting credential bootstrap via ${preflight.resolved.reviewerEmail.key}.`, {
    phase: 'reviewer-auth-session',
    reviewerEmailKey: preflight.resolved.reviewerEmail.key,
    reviewerPasswordKey: preflight.resolved.reviewerPassword.key,
    reviewerEmailMasked: maskSecret(preflight.resolved.reviewerEmail.value),
  });

  await page.waitForLoadState('networkidle');
  await page.waitForSelector('form[formgroup], form [formcontrolname="email"], input[formcontrolname="email"], input[type="email"]', { timeout: 30_000 });

  const emailField = page.locator('input[formcontrolname="email"], input[type="email"]').first();
  const passwordField = page.locator('input[formcontrolname="password"], input[type="password"]').first();
  const signInButton = page.locator('button[type="submit"]').first();

  await emailField.fill(preflight.resolved.reviewerEmail.value);
  await passwordField.fill(preflight.resolved.reviewerPassword.value);
  await signInButton.click();
  await page.waitForLoadState('networkidle');

  if (page.url().includes('/auth/sign-in')) {
    const diagnostics = await captureSignals({
      authDiagnostics: '[data-testid="reviewer-auth-diagnostics"]',
      authError: '[data-testid="reviewer-auth-error"]',
    });
    throw new Error(`Reviewer credential bootstrap did not leave sign-in route. Diagnostics: ${JSON.stringify(diagnostics)}`);
  }

  await context.storageState({ path: browserStateArtifactPath });
  logStep(`Reviewer credential bootstrap succeeded; captured browser state at ${path.relative(frontEndRoot, browserStateArtifactPath)}.`, {
    phase: 'reviewer-auth-session',
  });
  return true;
}

async function runWalkthrough(preflight) {
  const appUrl = preflight.resolved.appUrl.value.replace(/\/$/, '');
  const runtime = await ensureRuntime(appUrl);
  await createBrowserContext(preflight);
  await bootstrapReviewerSessionIfNeeded(preflight, appUrl);

  const summary = {
    commandName,
    startedAt: nowIso(),
    appUrl,
    stageOrder,
    artifacts: {
      runArtifactDir: path.relative(frontEndRoot, runArtifactDir),
      summary: path.relative(frontEndRoot, summaryArtifactPath),
      timeline: path.relative(frontEndRoot, timelineArtifactPath),
      trace: path.relative(frontEndRoot, tracePath),
      finalScreenshot: path.relative(frontEndRoot, finalScreenshotPath),
      publicListScreenshot: path.relative(frontEndRoot, publicListScreenshotPath),
      publicDetailScreenshot: path.relative(frontEndRoot, publicDetailScreenshotPath),
      browserState: fileExists(browserStateArtifactPath) ? path.relative(frontEndRoot, browserStateArtifactPath) : null,
      devServerLog: runtime.logPath ? path.relative(frontEndRoot, runtime.logPath) : null,
    },
    runtime,
    preflight: {
      supabaseUrlKey: preflight.resolved.supabaseUrl?.key ?? null,
      supabaseAnonKey: preflight.resolved.supabaseAnonKey?.key ?? null,
      reviewerSessionSource: preflight.reviewerState.reviewerStatePresent
        ? preflight.resolved.reviewerState.key
        : preflight.reviewerState.savedStatePresent
          ? path.relative(workspaceRoot, preflight.reviewerState.savedStatePath)
          : preflight.reviewerState.reviewerCredentialsPresent
            ? `${preflight.resolved.reviewerEmail.key}+${preflight.resolved.reviewerPassword.key}`
            : null,
    },
    stages: [],
  };

  const intakeFormData = {
    incidentDate: '2026-03-16',
    incidentLocation: `San Pedro, colonia Centro, frente al mercado municipal · ${runTimestamp}`,
    incidentType: 'Detención arbitraria',
    peopleInvolved: 'Dos policías municipales y una vecina testigo',
    contactPreference: 'Seguimiento solo con token',
    narrative: `Reporte automatizado para ${commandName}. Dos policías municipales detuvieron e intimidaron a la persona reportante frente al mercado municipal. Marca de ejecución: ${runTimestamp}.`,
    confidentialName: 'Mar',
    confidentialPhone: '+52 55 0101 0202',
    confidentialEmail: 'mar@seguro.test',
    confidentialSafeContactWindow: 'Después de las 18:00',
    confidentialPreferredChannel: 'Signal',
    confidentialNotes: 'No llamar en horario laboral.',
    evidenceLinkUrl: `https://evidence.test/video-${runTimestamp}`,
    evidenceLinkDescription: 'Video grabado por una persona vecina desde un local cercano.',
  };

  let caseToken = null;
  let publishedSlug = null;

  logStep('Stage 1/6: opening /intake and submitting one real report through the live intake route.', { stage: '/intake submission' });
  await page.goto(`${appUrl}/intake`, { waitUntil: 'networkidle' });
  await page.getByLabel('Fecha del incidente').fill(intakeFormData.incidentDate);
  await page.getByLabel('Lugar o referencia').fill(intakeFormData.incidentLocation);
  await page.getByLabel('Tipo de incidente').selectOption({ label: intakeFormData.incidentType });
  await page.getByLabel('Personas involucradas').fill(intakeFormData.peopleInvolved);
  await page.getByLabel('Preferencia para seguimiento').selectOption({ label: intakeFormData.contactPreference });
  await page.getByLabel('Relato de lo ocurrido').fill(intakeFormData.narrative);
  await page.getByLabel('Nombre o alias').fill(intakeFormData.confidentialName);
  await page.getByLabel('Teléfono o mensajería segura').fill(intakeFormData.confidentialPhone);
  await page.getByLabel('Correo confidencial').fill(intakeFormData.confidentialEmail);
  await page.getByLabel('Horario o ventana segura').fill(intakeFormData.confidentialSafeContactWindow);
  await page.getByLabel('Canal preferido').selectOption({ label: intakeFormData.confidentialPreferredChannel });
  await page.getByLabel('Indicaciones de seguridad para contactarte').fill(intakeFormData.confidentialNotes);
  await page.getByLabel('Enlace').fill(intakeFormData.evidenceLinkUrl);
  await page.getByLabel('Nota breve').fill(intakeFormData.evidenceLinkDescription);
  await page.locator('#addEvidenceLinkButton').click();
  await page.getByRole('button', { name: 'Enviar reporte' }).click();
  await page.waitForLoadState('networkidle');

  const intakeBlockedVisible = await page.locator('.status-card.failure').isVisible().catch(() => false);
  if (intakeBlockedVisible) {
    const blockedSignals = await captureSignals({
      intakeFailure: '.status-card.failure',
    });
    summary.stages.push({
      stage: '/intake submission',
      outcome: 'blocked',
      telemetry: blockedSignals,
    });
    throw new WalkthroughBlockedError('/intake submission', blockedSignals);
  }

  const intakeSuccess = await readIntakeSuccess();
  caseToken = intakeSuccess.token;
  summary.stages.push({
    stage: '/intake submission',
    outcome: 'success',
    telemetry: {
      tokenIssued: Boolean(caseToken),
      caseToken,
      receivedAt: intakeSuccess.receivedAt,
      successCopy: sanitizeText(intakeSuccess.successCopy?.includes('Guarda tu token privado') ? 'Guarda tu token privado en un lugar seguro.' : intakeSuccess.successCopy),
    },
  });

  logStep(`Stage 1/6 complete: intake issued case token ${caseToken}.`, {
    stage: '/intake submission',
    caseToken,
  });

  logStep('Stage 2/6: opening reviewer queue and confirming the new case is visible through reviewer live-read telemetry.', {
    stage: 'reviewer queue visibility',
    caseToken,
  });
  await page.goto(`${appUrl}/dashboard`, { waitUntil: 'networkidle' });
  const onAuthRoute = page.url().includes('/auth/sign-in');
  if (onAuthRoute) {
    const authSignals = await captureSignals({
      authDiagnostics: '[data-testid="reviewer-auth-diagnostics"]',
      authError: '[data-testid="reviewer-auth-error"]',
    });
    summary.stages.push({
      stage: 'reviewer queue visibility',
      outcome: 'blocked',
      telemetry: authSignals,
    });
    throw new WalkthroughBlockedError('reviewer queue visibility', authSignals);
  }

  await page.waitForSelector('[data-testid="queue-observability-card"]', { timeout: 15_000 });
  const queueSignals = await captureSignals({
    queueObservability: '[data-testid="queue-observability-card"]',
    queueList: '[data-testid="queue-list"]',
  });
  const queueText = queueSignals.queueList ?? '';
  if (String(queueSignals.queueObservability).includes('Lectura en vivo bloqueada') || !String(queueText).includes(caseToken)) {
    summary.stages.push({
      stage: 'reviewer queue visibility',
      outcome: 'blocked',
      telemetry: queueSignals,
    });
    throw new WalkthroughBlockedError('reviewer queue visibility', queueSignals);
  }
  summary.stages.push({
    stage: 'reviewer queue visibility',
    outcome: 'success',
    telemetry: queueSignals,
  });

  logStep('Stage 3/6: opening reviewer case detail and confirming live-read detail telemetry for the new case.', {
    stage: 'reviewer case detail visibility',
    caseToken,
  });
  await page.goto(`${appUrl}/dashboard/cases/${encodeURIComponent(caseToken)}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="case-detail-observability"]', { timeout: 15_000 });
  const detailSignals = await captureSignals({
    caseDetailObservability: '[data-testid="case-detail-observability"]',
    caseDetailWriteState: '[data-testid="case-detail-write-state"]',
  });
  if (String(detailSignals.caseDetailObservability).includes('bloqueado') || String(detailSignals.caseDetailObservability).includes('No pudimos abrir el caso')) {
    summary.stages.push({
      stage: 'reviewer case detail visibility',
      outcome: 'blocked',
      telemetry: detailSignals,
    });
    throw new WalkthroughBlockedError('reviewer case detail visibility', detailSignals);
  }
  summary.stages.push({
    stage: 'reviewer case detail visibility',
    outcome: 'success',
    telemetry: detailSignals,
  });

  logStep('Stage 4/6: saving moderation and publication data, then reloading to confirm live write/readback persistence.', {
    stage: 'moderation/publication persistence',
    caseToken,
  });
  await page.locator('[formcontrolname="status"]').selectOption('ready-for-publication');
  await page.locator('[formcontrolname="reviewerNotes"]').fill(`Se corroboró la secuencia básica del incidente. Marca ${runTimestamp}.`);
  await page.locator('[formcontrolname="corroborationSummary"]').fill('Video y relato coinciden en tiempo y lugar.');
  await page.locator('[data-testid="save-moderation-button"]').click();
  await page.waitForLoadState('networkidle');
  await page.locator('[formcontrolname="actorDisplayName"]').fill(`Patrulla MX-41 ${runTimestamp}`);
  await page.locator('[formcontrolname="actorRole"]').fill('Unidad policial');
  await page.locator('[formcontrolname="incidentSummary"]').fill(`Detención arbitraria reportada frente al mercado municipal. Marca ${runTimestamp}.`);
  await page.locator('[formcontrolname="cityRegion"]').fill('San Pedro');
  await page.locator('[formcontrolname="tags"]').fill('detención arbitraria, policía');
  await page.locator('[data-testid="save-publication-button"]').click();
  await page.waitForLoadState('networkidle');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="case-detail-observability"]', { timeout: 15_000 });

  const persistedSignals = await captureSignals({
    caseDetailObservability: '[data-testid="case-detail-observability"]',
    caseDetailWriteState: '[data-testid="case-detail-write-state"]',
    caseDetailFeedback: '[data-testid="case-detail-feedback"]',
  });

  if (!String(persistedSignals.caseDetailWriteState).includes('Escritura en vivo confirmada')) {
    summary.stages.push({
      stage: 'moderation/publication persistence',
      outcome: 'blocked',
      telemetry: persistedSignals,
    });
    throw new WalkthroughBlockedError('moderation/publication persistence', persistedSignals);
  }

  publishedSlug = slugify(`Patrulla MX-41 ${runTimestamp}`, 'Unidad policial', 'San Pedro');
  summary.stages.push({
    stage: 'moderation/publication persistence',
    outcome: 'success',
    telemetry: {
      ...persistedSignals,
      expectedSlug: publishedSlug,
    },
  });

  logStep(`Stage 5/6: loading /actores and confirming the published actor is visible with live public-read telemetry.`, {
    stage: '/actores visibility',
    expectedSlug: publishedSlug,
  });
  await page.goto(`${appUrl}/actores`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="public-actor-list-observability"]', { timeout: 15_000 });
  await page.screenshot({ path: publicListScreenshotPath, fullPage: true });
  const publicListSignals = await captureSignals({
    publicListObservability: '[data-testid="public-actor-list-observability"]',
    publicListHeading: '[data-testid="public-actor-list-heading"]',
    publicListGrid: '[data-testid="public-actor-list-grid"]',
    publicFeatured: '[data-testid="public-actor-featured-card"]',
  });
  const publicListBody = [publicListSignals.publicListGrid, publicListSignals.publicFeatured, await page.textContent('body').catch(() => '')].join(' ');
  if (String(publicListSignals.publicListObservability).includes('bloqueada') || !String(publicListBody).includes(`Patrulla MX-41 ${runTimestamp}`)) {
    summary.stages.push({
      stage: '/actores visibility',
      outcome: 'blocked',
      telemetry: publicListSignals,
    });
    throw new WalkthroughBlockedError('/actores visibility', publicListSignals);
  }
  summary.stages.push({
    stage: '/actores visibility',
    outcome: 'success',
    telemetry: publicListSignals,
  });

  logStep('Stage 6/6: opening /actores/:slug and confirming the public detail route resolves through the live public-read seam.', {
    stage: '/actores/:slug visibility',
    expectedSlug: publishedSlug,
  });
  await page.goto(`${appUrl}/actores/${publishedSlug}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="public-actor-detail-observability"]', { timeout: 15_000 });
  await page.screenshot({ path: publicDetailScreenshotPath, fullPage: true });
  const publicDetailSignals = await captureSignals({
    publicDetailObservability: '[data-testid="public-actor-detail-observability"]',
    publicDetailName: '[data-testid="public-actor-detail-name"]',
    publicDetailStatuses: '[data-testid="public-actor-detail-statuses"]',
    publicRollupList: '[data-testid="public-actor-rollup-list"]',
  });
  if (String(publicDetailSignals.publicDetailObservability).includes('bloqueada') || !String(publicDetailSignals.publicDetailName).includes(`Patrulla MX-41 ${runTimestamp}`)) {
    summary.stages.push({
      stage: '/actores/:slug visibility',
      outcome: 'blocked',
      telemetry: publicDetailSignals,
    });
    throw new WalkthroughBlockedError('/actores/:slug visibility', publicDetailSignals);
  }
  summary.stages.push({
    stage: '/actores/:slug visibility',
    outcome: 'success',
    telemetry: publicDetailSignals,
  });

  await page.screenshot({ path: finalScreenshotPath, fullPage: true });
  summary.completedAt = nowIso();
  summary.result = 'success';
  summary.caseToken = caseToken;
  summary.publicSlug = publishedSlug;
  summary.timelineEntries = timeline.length;
  return summary;
}

function slugify(actorDisplayName, actorRole, cityRegion) {
  return [actorDisplayName, actorRole, cityRegion]
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

class WalkthroughBlockedError extends Error {
  constructor(stage, telemetry) {
    super(`Walkthrough blocked at ${stage}`);
    this.name = 'WalkthroughBlockedError';
    this.stage = stage;
    this.telemetry = sanitizeTelemetry(telemetry);
  }
}

async function cleanup() {
  try {
    if (traceStarted && context) {
      await context.tracing.stop({ path: tracePath });
    }
  } catch {
    // ignore cleanup failures
  }

  try {
    await page?.close();
  } catch {
    // ignore cleanup failures
  }

  try {
    await context?.close();
  } catch {
    // ignore cleanup failures
  }

  try {
    await browser?.close();
  } catch {
    // ignore cleanup failures
  }

  if (activeServerProcess && !activeServerProcess.killed) {
    activeServerProcess.kill();
  }
}

async function main() {
  loadDotenvFile(dotenvPath);
  ensureDirectory(runArtifactDir);
  const preflight = buildPreflight();
  emitPreflightSummary(preflight);

  if (preflight.blockedReasons.length) {
    const blockedSummary = {
      commandName,
      startedAt: nowIso(),
      result: 'blocked-preflight',
      blockedReasons: preflight.blockedReasons,
      stageOrder,
      artifacts: {
        runArtifactDir: path.relative(frontEndRoot, runArtifactDir),
        blocked: path.relative(frontEndRoot, blockedArtifactPath),
        summary: path.relative(frontEndRoot, summaryArtifactPath),
        timeline: path.relative(frontEndRoot, timelineArtifactPath),
      },
    };
    fs.writeFileSync(blockedArtifactPath, JSON.stringify(blockedSummary, null, 2), 'utf8');
    persistArtifacts(blockedSummary);
    process.exit(1);
  }

  let summary;
  try {
    summary = await runWalkthrough(preflight);
    persistArtifacts(summary);
    logLine('Walkthrough complete.');
    summary.stages.forEach((stage, index) => {
      logLine(`  ${index + 1}. ${stage.stage}: ${stage.outcome}`);
    });
    logLine(`Artifacts: ${path.relative(frontEndRoot, runArtifactDir)}`);
    logLine(`Summary JSON: ${path.relative(frontEndRoot, summaryArtifactPath)}`);
    logLine(`Trace ZIP: ${path.relative(frontEndRoot, tracePath)}`);
  } catch (error) {
    if (error instanceof WalkthroughBlockedError) {
      const blockedSummary = {
        commandName,
        startedAt: nowIso(),
        completedAt: nowIso(),
        result: 'blocked-runtime',
        blockingStage: error.stage,
        blockedTelemetry: error.telemetry,
        stageOrder,
        artifacts: {
          runArtifactDir: path.relative(frontEndRoot, runArtifactDir),
          blocked: path.relative(frontEndRoot, blockedArtifactPath),
          summary: path.relative(frontEndRoot, summaryArtifactPath),
          timeline: path.relative(frontEndRoot, timelineArtifactPath),
          trace: path.relative(frontEndRoot, tracePath),
          finalScreenshot: fileExists(finalScreenshotPath) ? path.relative(frontEndRoot, finalScreenshotPath) : null,
          publicListScreenshot: fileExists(publicListScreenshotPath) ? path.relative(frontEndRoot, publicListScreenshotPath) : null,
          publicDetailScreenshot: fileExists(publicDetailScreenshotPath) ? path.relative(frontEndRoot, publicDetailScreenshotPath) : null,
        },
        timelineEntries: timeline.length,
      };
      fs.writeFileSync(blockedArtifactPath, JSON.stringify(blockedSummary, null, 2), 'utf8');
      persistArtifacts(blockedSummary);
      logBlock(`Walkthrough blocked at ${error.stage}.`, { stage: error.stage, telemetry: error.telemetry });
      logLine(`Blocked artifact: ${path.relative(frontEndRoot, blockedArtifactPath)}`);
      process.exitCode = 1;
    } else {
      appendTimeline('fatal', error instanceof Error ? error.message : 'unknown-error');
      const fatalSummary = {
        commandName,
        startedAt: nowIso(),
        completedAt: nowIso(),
        result: 'error',
        error: sanitizeText(error instanceof Error ? error.stack ?? error.message : String(error)),
        stageOrder,
        artifacts: {
          runArtifactDir: path.relative(frontEndRoot, runArtifactDir),
          summary: path.relative(frontEndRoot, summaryArtifactPath),
          timeline: path.relative(frontEndRoot, timelineArtifactPath),
          trace: fileExists(tracePath) ? path.relative(frontEndRoot, tracePath) : null,
        },
      };
      persistArtifacts(fatalSummary);
      throw error;
    }
  } finally {
    await cleanup();
  }
}

await main();
