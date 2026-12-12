import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

/** Key the mock accepts. Not a real credential. */
export const MOCK_API_KEY = 'mock-key-for-e2e';

export const MOCK_MODELS = ['mock/gemini-2.5-flash-audio', 'mock/claude-haiku', 'mock/text-only'];

export interface AudioCheck {
  format: string;
  riff: boolean;
  sampleRate: number;
  channels: number;
  bytes: number;
  /** Loudness of the samples: near 0 means the recording was silent. */
  rms: number;
}

export interface RecordedRequest {
  path: string;
  authorization: string | undefined;
  model?: string;
  kind: 'models' | 'transcription' | 'summary' | 'other';
  audio?: AudioCheck;
  text?: string;
}

/** What the mock "hears" in every chunk: the lecture clip's script, chunk-relative times. */
export const MOCK_SEGMENTS = [
  { start: 0, end: 5.5, text: 'Selamat malam semuanya. Hari ini kita membahas normalisasi basis data sampai bentuk normal ketiga.' },
  { start: 5.5, end: 11, text: 'Tugas desain ERD dikumpulkan paling lambat hari Senin jam sepuluh malam.' },
  { start: 11, end: 14, text: 'Kita sepakat kuis minggu depan bersifat tutup buku.', speaker: 'Dosen' }
];

export const MOCK_SUMMARY = {
  keyPoints: ['Materi hari ini: normalisasi basis data sampai bentuk normal ketiga (3NF).'],
  decisions: ['Kuis minggu depan bersifat tutup buku.'],
  tasks: [{ text: 'Kumpulkan tugas desain ERD', owner: 'Semua mahasiswa', due: 'Senin, 22.00' }]
};

function readBody(request: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    request.on('data', chunk => chunks.push(chunk as Buffer));
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    request.on('error', reject);
  });
}

function inspectWav(base64: string, format: string): AudioCheck {
  const bytes = Buffer.from(base64, 'base64');
  let sum = 0;
  const samples = Math.max(0, Math.floor((bytes.length - 44) / 2));
  for (let index = 0; index < samples; index += 1) {
    const sample = bytes.readInt16LE(44 + index * 2) / 32768;
    sum += sample * sample;
  }
  return {
    rms: samples > 0 ? Math.sqrt(sum / samples) : 0,
    format,
    riff: bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE',
    channels: bytes.length > 24 ? bytes.readUInt16LE(22) : 0,
    sampleRate: bytes.length > 28 ? bytes.readUInt32LE(24) : 0,
    bytes: bytes.length
  };
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * A local OpenAI-compatible API (`/v1/models`, `/v1/chat/completions`) that records what it was sent,
 * plus a "lecture" page that plays an Indonesian clip as the tab's audio once the test starts it.
 * @param lectureWav - path of the clip the lecture page plays
 * @param delayMs - how long each completion takes, so the processing screen can be seen
 */
export async function startMockApi(lectureWav: string, delayMs = 1500) {
  const requests: RecordedRequest[] = [];
  const wav = readFileSync(lectureWav);

  const server: Server = createServer(async(request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const send = (status: number, body: unknown) => {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(body));
    };

    if (url.pathname === '/lecture.wav') {
      response.writeHead(200, { 'Content-Type': 'audio/wav' });
      response.end(wav);
      return;
    }
    if (url.pathname === '/lecture.html') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end('<!doctype html><title>Basis Data – Normalisasi 3NF</title><h1>Kuliah daring</h1><audio src="/lecture.wav" preload="auto" controls></audio>');
      return;
    }

    const authorization = request.headers.authorization;
    if (authorization !== `Bearer ${MOCK_API_KEY}`) {
      requests.push({ path: url.pathname, authorization, kind: 'other' });
      send(401, { error: { message: 'Invalid API key', type: 'invalid_request_error' } });
      return;
    }

    if (request.method === 'GET' && url.pathname === '/v1/models') {
      requests.push({ path: url.pathname, authorization, kind: 'models' });
      send(200, { object: 'list', data: MOCK_MODELS.map(id => ({ id, object: 'model', owned_by: 'mock' })) });
      return;
    }

    if (request.method === 'POST' && url.pathname === '/v1/chat/completions') {
      const body = JSON.parse(await readBody(request)) as {
        model: string;
        messages: { role: string; content: string | { type: string; text?: string; input_audio?: { data: string; format: string; }; }[]; }[];
      };
      const parts = body.messages.flatMap(message => (typeof message.content === 'string' ? [{ type: 'text', text: message.content }] : message.content));
      const audioPart = parts.find(part => part.type === 'input_audio');
      const text = parts.filter(part => part.type === 'text').map(part => part.text ?? '').join('\n');
      await sleep(delayMs);

      if (audioPart?.input_audio) {
        requests.push({
          path: url.pathname,
          authorization,
          model: body.model,
          kind: 'transcription',
          audio: inspectWav(audioPart.input_audio.data, audioPart.input_audio.format),
          text
        });
        if (body.model === 'mock/text-only') {
          send(400, { error: { message: 'This model does not accept audio input' } });
          return;
        }
        const content = '```json\n' + JSON.stringify({ segments: MOCK_SEGMENTS }) + '\n```';
        send(200, { choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }] });
        return;
      }

      requests.push({ path: url.pathname, authorization, model: body.model, kind: 'summary', text });
      send(200, { choices: [{ index: 0, message: { role: 'assistant', content: JSON.stringify(MOCK_SUMMARY) }, finish_reason: 'stop' }] });
      return;
    }

    send(404, { error: { message: `No route ${request.method} ${url.pathname}` } });
  });

  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${port}`,
    baseUrl: `http://127.0.0.1:${port}/v1`,
    requests,
    close: () => new Promise<void>(resolve => server.close(() => resolve()))
  };
}
