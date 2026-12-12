import { afterEach, describe, expect, it, vi } from 'vitest';

import { planChunks, withRetry } from '@/packages/libs/Transcription/chunks';
import {
  extractJson,
  mergeTranscripts,
  parseSummaryAnswer,
  parseTimestamp,
  parseTranscriptAnswer
} from '@/packages/libs/Transcription/parse';
import { transcriptToPromptText } from '@/packages/libs/Transcription/prompts';
import { summarizeTranscript, transcribeChunk } from '@/packages/libs/Transcription/requests';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('planChunks', () => {
  it('splits into chunks of at most chunkMs on the recording timeline', () => {
    expect(planChunks(400_000, 150_000, 300_000)).toEqual([
      { offsetMs: 300_000, durationMs: 150_000 },
      { offsetMs: 450_000, durationMs: 150_000 },
      { offsetMs: 600_000, durationMs: 100_000 }
    ]);
  });

  it('joins a very short last piece to the chunk before', () => {
    expect(planChunks(305_000, 150_000)).toEqual([
      { offsetMs: 0, durationMs: 150_000 },
      { offsetMs: 150_000, durationMs: 155_000 }
    ]);
  });

  it('keeps a short recording as one chunk and an empty one as none', () => {
    expect(planChunks(4_000, 150_000)).toEqual([{ offsetMs: 0, durationMs: 4_000 }]);
    expect(planChunks(0, 150_000)).toEqual([]);
  });

  it('covers two hours without gaps', () => {
    const chunks = planChunks(2 * 3600_000, 150_000);
    expect(chunks).toHaveLength(48);
    chunks.forEach((chunk, index) => {
      if (index > 0) expect(chunk.offsetMs).toBe(chunks[index - 1]!.offsetMs + chunks[index - 1]!.durationMs);
    });
  });
});

describe('withRetry', () => {
  it('retries a failed chunk and returns its result', async() => {
    let calls = 0;
    const result = await withRetry(async() => {
      calls += 1;
      if (calls < 3) throw new Error('flaky');
      return 'ok';
    }, { attempts: 3, delayMs: 1 });
    expect(result).toBe('ok');
    expect(calls).toBe(3);
  });

  it('stops at once on an error that is not retryable', async() => {
    let calls = 0;
    await expect(withRetry(async() => {
      calls += 1;
      throw new Error('401');
    }, { attempts: 3, delayMs: 1, isRetryable: () => false })).rejects.toThrow('401');
    expect(calls).toBe(1);
  });

  it('gives up after the last attempt with the last error', async() => {
    await expect(withRetry(async attempt => {
      throw new Error(`fail ${attempt}`);
    }, { attempts: 2, delayMs: 1 })).rejects.toThrow('fail 2');
  });
});

describe('extractJson', () => {
  it('reads plain JSON, a fenced block, or JSON inside prose', () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
    expect(extractJson('```json\n{"a":2}\n```')).toEqual({ a: 2 });
    expect(extractJson('Here you go: {"a":3} done')).toEqual({ a: 3 });
    expect(extractJson('[1,2]')).toEqual([1, 2]);
  });

  it('throws when there is no JSON', () => {
    expect(() => extractJson('maaf, tidak bisa')).toThrow('no JSON');
  });
});

describe('parseTimestamp', () => {
  it('reads seconds and clock forms', () => {
    expect(parseTimestamp(75)).toBe(75_000);
    expect(parseTimestamp(4.25)).toBe(4_250);
    expect(parseTimestamp('75.5')).toBe(75_500);
    expect(parseTimestamp('01:15')).toBe(75_000);
    expect(parseTimestamp('[1:01:15]')).toBe(3_675_000);
    expect(parseTimestamp('00:01.500')).toBe(1_500);
  });

  it('returns null for what it cannot read', () => {
    expect(parseTimestamp('soon')).toBeNull();
    expect(parseTimestamp(-1)).toBeNull();
    expect(parseTimestamp(null)).toBeNull();
    expect(parseTimestamp('1:2:3:4')).toBeNull();
  });
});

describe('parseTranscriptAnswer', () => {
  it('moves chunk-relative times onto the recording timeline', () => {
    const answer = JSON.stringify({ segments: [
      { start: 0, end: 4.2, text: 'Selamat malam.' },
      { start: '00:05', end: '00:09', text: 'Kita mulai.', speaker: 'Dosen' }
    ] });
    expect(parseTranscriptAnswer(answer, 300_000, 150_000)).toEqual([
      { startMs: 300_000, endMs: 304_200, text: 'Selamat malam.' },
      { startMs: 305_000, endMs: 309_000, text: 'Kita mulai.', speaker: 'Dosen' }
    ]);
  });

  it('accepts a bare list, skips empty text, clamps to the chunk and fills a missing start', () => {
    const answer = '[{"start":1,"end":2,"text":"a"},{"text":"  "},{"end":3,"text":"b"},{"start":200,"end":999,"text":"c"}]';
    expect(parseTranscriptAnswer(answer, 0, 150_000)).toEqual([
      { startMs: 1_000, endMs: 2_000, text: 'a' },
      { startMs: 2_000, endMs: 3_000, text: 'b' },
      { startMs: 150_000, endMs: 150_000, text: 'c' }
    ]);
  });

  it('throws when there is no segment list', () => {
    expect(() => parseTranscriptAnswer('{"text":"x"}', 0, 1000)).toThrow('segments');
  });
});

describe('mergeTranscripts', () => {
  it('keeps the chunks in time order', () => {
    const merged = mergeTranscripts([
      [{ startMs: 150_000, endMs: 151_000, text: 'dua' }],
      [{ startMs: 0, endMs: 1_000, text: 'satu' }]
    ]);
    expect(merged.map(segment => segment.text)).toEqual(['satu', 'dua']);
  });
});

describe('parseSummaryAnswer', () => {
  it('reads the three sections', () => {
    const summary = parseSummaryAnswer('```json\n{"keyPoints":["3NF"],"decisions":["Kuis tutup buku"],"tasks":[{"text":"Kumpulkan ERD","owner":"Semua","due":"Senin"},"Baca bab 5"]}\n```');
    expect(summary).toEqual({
      keyPoints: ['3NF'],
      decisions: ['Kuis tutup buku'],
      tasks: [{ text: 'Kumpulkan ERD', owner: 'Semua', due: 'Senin' }, { text: 'Baca bab 5' }]
    });
  });

  it('treats a missing section as empty', () => {
    expect(parseSummaryAnswer('{"keyPoints":["a"]}')).toEqual({ keyPoints: ['a'], decisions: [], tasks: [] });
  });

  it('rejects an answer that is not an object', () => {
    expect(() => parseSummaryAnswer('["a"]')).toThrow('not an object');
  });
});

describe('requests', () => {
  const connection = { baseUrl: 'https://api.example.test/v1', apiKey: 'k' };

  it('transcribeChunk sends input_audio and returns segments on the timeline', async() => {
    const fetchMock = vi.fn(async() => new Response(JSON.stringify({
      choices: [{ message: { content: '{"segments":[{"start":1,"end":2,"text":"Halo"}]}' } }]
    })));
    vi.stubGlobal('fetch', fetchMock);
    const segments = await transcribeChunk({
      connection,
      model: 'gemini-flash',
      chunk: { offsetMs: 150_000, durationMs: 150_000 },
      audioBase64: 'UklGRg==',
      format: 'wav'
    });
    expect(segments).toEqual([{ startMs: 151_000, endMs: 152_000, text: 'Halo' }]);
    const body = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.model).toBe('gemini-flash');
    expect(body.messages[0].content[1]).toEqual({ type: 'input_audio', input_audio: { data: 'UklGRg==', format: 'wav' } });
    expect(body.messages[0].content[0].text).toContain('02:30');
  });

  it('summarizeTranscript sends the timestamped transcript', async() => {
    const fetchMock = vi.fn(async() => new Response(JSON.stringify({
      choices: [{ message: { content: '{"keyPoints":["x"],"decisions":[],"tasks":[]}' } }]
    })));
    vi.stubGlobal('fetch', fetchMock);
    const transcript = [{ startMs: 65_000, endMs: 70_000, text: 'Tugas dikumpulkan Senin.', speaker: 'Dosen' }];
    await expect(summarizeTranscript({ connection, model: 'haiku', transcript })).resolves.toEqual({ keyPoints: ['x'], decisions: [], tasks: [] });
    const body = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body.messages[1].content).toContain('[01:05] Dosen: Tugas dikumpulkan Senin.');
    expect(transcriptToPromptText(transcript)).toBe('[01:05] Dosen: Tugas dikumpulkan Senin.');
  });
});
