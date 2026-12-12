import { type BrowserContext, chromium, type Worker } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const EXTENSION_PATH = resolve('.output/chrome-mv3');

/** Id Chrome gives an unpacked extension: the first 32 hex digits of SHA-256 of its path, as a–p. */
export function unpackedExtensionId(path: string): string {
  return [...createHash('sha256').update(path).digest('hex').slice(0, 32)]
    .map(digit => String.fromCharCode(97 + parseInt(digit, 16)))
    .join('');
}

export interface LaunchOptions {
  /** WAV the fake microphone plays, looped from when the microphone is opened. */
  micWav: string;
}

/**
 * Chromium with the built extension loaded. Media flags:
 * - `--use-fake-device-for-media-stream` + `--use-file-for-fake-audio-capture`: the microphone plays a WAV
 * - `--auto-accept-camera-and-microphone-capture`: the microphone prompt is accepted (headless has no UI).
 *   `--use-fake-ui-for-media-stream` is not used: it breaks tab capture ("Requested device not found").
 * - `--allowlisted-extension-id`: tabCapture without the toolbar click that a person makes
 * - `--autoplay-policy=no-user-gesture-required`: the lecture page plays without a click
 */
export async function launchWithExtension(options: LaunchOptions): Promise<{ context: BrowserContext; extensionId: string; worker: Worker; }> {
  const extensionId = unpackedExtensionId(EXTENSION_PATH);
  const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'nyimak-e2e-')), {
    executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
    headless: process.env.HEADED ? false : true,
    acceptDownloads: true,
    // Playwright mutes headless Chromium; a muted tab is silent to tabCapture, so the lecture would not be recorded.
    ignoreDefaultArgs: ['--mute-audio'],
    args: [
      `--disable-extensions-except=${EXTENSION_PATH}`,
      `--load-extension=${EXTENSION_PATH}`,
      `--allowlisted-extension-id=${extensionId}`,
      '--use-fake-device-for-media-stream',
      `--use-file-for-fake-audio-capture=${resolve(options.micWav)}`,
      '--auto-accept-camera-and-microphone-capture',
      '--autoplay-policy=no-user-gesture-required'
    ]
  });
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
  const actualId = new URL(worker.url()).host;
  if (actualId !== extensionId) {
    throw new Error(`Extension id ${actualId} is not the computed ${extensionId}: the tabCapture allowlist would not match`);
  }
  return { context, extensionId, worker };
}
