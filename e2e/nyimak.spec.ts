import { expect, type Page, test } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { auditContrast, type ContrastFailure } from './support/contrast';
import { launchWithExtension } from './support/extension';
import { MOCK_API_KEY, startMockApi } from './support/mock-api';

/**
 * The whole flow in a real Chromium with the extension loaded: settings → record tab + mic →
 * processing → session with timestamped transcript and three summary sections → exports → history.
 *
 * Offline by default, against a local mock API. With NYIMAK_E2E_BASE_URL and NYIMAK_E2E_API_KEY set
 * (and the two NYIMAK_E2E_*_MODEL), it runs once against that real API instead.
 */

const ARTIFACTS = join('e2e-artifacts', process.env.NYIMAK_E2E_BASE_URL ? 'real' : 'mock');
/** The fake microphone asks its question in the first 6 s; the lecture starts after it, so the voices take turns. */
const LECTURE_START_MS = 7_000;
const real = process.env.NYIMAK_E2E_BASE_URL
  ? {
    baseUrl: process.env.NYIMAK_E2E_BASE_URL,
    apiKey: process.env.NYIMAK_E2E_API_KEY ?? '',
    transcriptionModel: process.env.NYIMAK_E2E_TRANSCRIPTION_MODEL ?? '',
    summaryModel: process.env.NYIMAK_E2E_SUMMARY_MODEL ?? ''
  }
  : null;

test.setTimeout(real ? 15 * 60_000 : 4 * 60_000);

const contrastFailures: ContrastFailure[] = [];

/** A screenshot of the screen as it is, and its text checked for contrast in light and in dark. */
async function shot(page: Page, name: string) {
  mkdirSync(ARTIFACTS, { recursive: true });
  await page.screenshot({ path: join(ARTIFACTS, `${name}.png`), fullPage: true });
  contrastFailures.push(...await auditContrast(page, name));
}

test('record, transcribe, summarise, export and list a session', async() => {
  mkdirSync(ARTIFACTS, { recursive: true });
  const mock = await startMockApi('e2e/fixtures/lecture-id.wav');
  const { context, extensionId, worker } = await launchWithExtension({ micWav: 'e2e/fixtures/question-id.wav' });
  const extensionUrl = (path: string) => `chrome-extension://${extensionId}/${path}`;

  try {
    // 1. Empty history.
    const dashboard = await context.newPage();
    await dashboard.setViewportSize({ width: 1280, height: 800 });
    await dashboard.goto(extensionUrl('dashboard.html#/'));
    await expect(dashboard.getByTestId('history-empty')).toBeVisible();
    await shot(dashboard, '01-riwayat-kosong');

    // 2. Settings: a wrong key is reported invalid, the right one valid and fills the model lists.
    await dashboard.goto(extensionUrl('dashboard.html#/settings'));
    await dashboard.getByTestId('base-url').fill(real?.baseUrl ?? mock.baseUrl);
    if (!real) {
      await dashboard.getByTestId('api-key').fill('wrong-key');
      await dashboard.getByTestId('check-connection').click();
      await expect(dashboard.getByTestId('connection-status')).toHaveAttribute('data-state', 'invalid');
      await shot(dashboard, '02-pengaturan-gagal');
    }
    await dashboard.getByTestId('api-key').fill(real?.apiKey ?? MOCK_API_KEY);
    await dashboard.getByTestId('check-connection').click();
    await expect(dashboard.getByTestId('connection-status')).toHaveAttribute('data-state', 'valid', { timeout: 30_000 });
    if (real) {
      await dashboard.getByTestId('transcription-model').selectOption(real.transcriptionModel);
      await dashboard.getByTestId('summary-model').selectOption(real.summaryModel);
    } else {
      await expect(dashboard.getByTestId('transcription-model')).toHaveValue('mock/gemini-2.5-flash-audio');
      await expect(dashboard.getByTestId('summary-model')).toHaveValue('mock/claude-haiku');
    }
    await shot(dashboard, '03-pengaturan');

    // 3. A student asks a question into the (fake) microphone, then the lecture tab plays: the side panel
    //    records both. The microphone clip is the question followed by silence, and the lecture plays once.
    const lecture = await context.newPage();
    await lecture.goto(`${mock.origin}/lecture.html`);
    const tabId = await worker.evaluate(async() => {
      // Runs in the extension's service worker, where `chrome` is the extension API.
      const { chrome } = globalThis as any;
      const [tab] = await chrome.tabs.query({ url: 'http://127.0.0.1/*' });
      return tab?.id as number | undefined;
    });
    expect(tabId).toBeDefined();

    const panel = await context.newPage();
    await panel.setViewportSize({ width: 380, height: 720 });
    await panel.goto(extensionUrl(`sidepanel.html?tabId=${tabId}`));
    await expect(panel.getByTestId('recorder-status')).toHaveAttribute('data-status', 'idle');
    await expect(panel.getByTestId('session-title')).toHaveValue('Basis Data – Normalisasi 3NF');
    await panel.getByTestId('session-title').fill('Basis Data – Normalisasi 3NF (e2e)');
    await shot(panel, '04-panel-siap');

    await panel.getByTestId('record-start').click();
    await expect(panel.getByTestId('recorder-status')).toHaveAttribute('data-status', 'recording', { timeout: 15_000 });
    const recordingStartedAt = Date.now();
    await panel.waitForTimeout(LECTURE_START_MS);
    await lecture.evaluate(() => document.querySelector('audio')!.play());
    // The lecture must be audible: a muted tab is recorded as silence, and only the microphone would be transcribed.
    await expect.poll(() => worker.evaluate(async(id: number) => {
      const { chrome } = globalThis as any;
      return (await chrome.tabs.get(id)).audible as boolean;
    }, tabId!), { timeout: 10_000 }).toBe(true);
    await expect.poll(() => lecture.evaluate(() => document.querySelector('audio')!.ended), { timeout: 60_000 }).toBe(true);
    await panel.waitForTimeout(1_000);
    const recordedSeconds = (Date.now() - recordingStartedAt) / 1000;
    await expect(panel.getByTestId('recorder-timer')).not.toHaveText('00:00');
    await shot(panel, '05-panel-rekam');

    await panel.getByTestId('record-stop').click();
    await expect(panel.getByTestId('processing-card')).toBeVisible({ timeout: 30_000 });
    await shot(panel, '06-panel-proses');
    await expect(panel.getByTestId('recorder-status')).toHaveAttribute('data-status', 'idle', { timeout: real ? 12 * 60_000 : 120_000 });

    // 4. History lists the session; its page has the transcript with timestamps and the three sections.
    await dashboard.goto(extensionUrl('dashboard.html#/'));
    await expect(dashboard.getByTestId('session-card')).toHaveCount(1);
    await shot(dashboard, '07-riwayat');
    await dashboard.getByTestId('session-card').first().click();
    const session = dashboard.getByTestId('session-page');
    await expect(session).toHaveAttribute('data-status', 'done', { timeout: 30_000 });
    await expect(dashboard.getByTestId('session-title')).toHaveText('Basis Data – Normalisasi 3NF (e2e)');
    const lines = dashboard.getByTestId('transcript-line');
    await expect(lines.first()).toBeVisible();
    await expect(lines.first()).toContainText(/^\s*\d{2}:\d{2}/);
    for (const section of ['summary-key-points', 'summary-decisions', 'summary-tasks']) {
      await expect(dashboard.getByTestId(section)).toBeVisible();
    }
    await shot(dashboard, '08-sesi');

    // 5. Exports.
    await dashboard.getByTestId('export-button').click();
    await shot(dashboard, '09-sesi-ekspor');
    const [markdownDownload] = await Promise.all([dashboard.waitForEvent('download'), dashboard.getByTestId('export-md').click()]);
    const markdownPath = join(ARTIFACTS, markdownDownload.suggestedFilename());
    await markdownDownload.saveAs(markdownPath);
    await dashboard.getByTestId('export-button').click();
    const [textDownload] = await Promise.all([dashboard.waitForEvent('download'), dashboard.getByTestId('export-txt').click()]);
    const textPath = join(ARTIFACTS, textDownload.suggestedFilename());
    await textDownload.saveAs(textPath);

    // Reading the clipboard back needs a permission the extension does not ask for: keep what is written.
    await dashboard.evaluate(() => {
      const write = navigator.clipboard.writeText.bind(navigator.clipboard);
      navigator.clipboard.writeText = async(text: string) => {
        (window as unknown as { copied: string; }).copied = text;
        await write(text);
      };
    });
    await dashboard.getByTestId('export-button').click();
    await dashboard.getByTestId('copy-summary').click();
    await expect(dashboard.getByRole('status')).toHaveText('Ringkasan disalin');
    const clipboard = await dashboard.evaluate(() => (window as unknown as { copied: string; }).copied);
    expect(clipboard).toContain('Poin penting:');
    expect(clipboard).toContain('Tugas:');

    const markdown = readFileSync(markdownPath, 'utf8');
    const text = readFileSync(textPath, 'utf8');
    expect(markdownDownload.suggestedFilename()).toBe('basis-data-normalisasi-3nf-e2e.md');
    expect(textDownload.suggestedFilename()).toBe('basis-data-normalisasi-3nf-e2e.txt');
    for (const heading of ['# Basis Data – Normalisasi 3NF (e2e)', '### Poin penting', '### Keputusan', '### Tugas', '## Transkrip']) {
      expect(markdown).toContain(heading);
    }
    expect(markdown).toMatch(/- \*\*\[\d{2}:\d{2}\]\*\* /);
    for (const heading of ['Poin penting:', 'Keputusan:', 'Tugas:', 'TRANSKRIP']) {
      expect(text).toContain(heading);
    }
    expect(text).toMatch(/\[\d{2}:\d{2}\] /);

    const transcript = await lines.allInnerTexts();
    writeFileSync(join(ARTIFACTS, 'transcript.txt'), `${transcript.join('\n')}\n`);

    if (!real) {
      // 6. What the API was sent: WAV 16 kHz mono as input_audio, with sound in it, and the key.
      const transcriptions = mock.requests.filter(request => request.kind === 'transcription');
      const summaries = mock.requests.filter(request => request.kind === 'summary');
      writeFileSync(join(ARTIFACTS, 'mock-requests.json'), JSON.stringify(mock.requests, null, 2));
      expect(transcriptions.length).toBeGreaterThanOrEqual(1);
      for (const request of transcriptions) {
        expect(request.model).toBe('mock/gemini-2.5-flash-audio');
        expect(request.audio).toMatchObject({ format: 'wav', riff: true, sampleRate: 16_000, channels: 1 });
        expect(request.audio?.bytes ?? 0).toBeGreaterThan(16_000 * 2 * (recordedSeconds - 5));
        expect(request.audio?.rms ?? 0).toBeGreaterThan(0.01);
      }
      expect(summaries).toHaveLength(1);
      expect(summaries[0]?.model).toBe('mock/claude-haiku');
      expect(summaries[0]?.text).toContain('normalisasi basis data');
      await expect(lines).toHaveCount(3 * transcriptions.length);
      await expect(dashboard.getByTestId('summary-tasks')).toContainText('Kumpulkan tugas desain ERD');
    }

    // 7. The microphone permission page after the grant, then every screen's text readable in both themes.
    await dashboard.goto(extensionUrl('dashboard.html#/mic'));
    await dashboard.getByTestId('microphone-allow').click();
    await expect(dashboard.getByTestId('microphone-granted')).toBeVisible();
    await shot(dashboard, '10-izin-mikrofon');
    writeFileSync(join(ARTIFACTS, 'contrast.json'), JSON.stringify(contrastFailures, null, 2));
    expect(contrastFailures).toEqual([]);
  } finally {
    await context.close();
    await mock.close();
  }
});
