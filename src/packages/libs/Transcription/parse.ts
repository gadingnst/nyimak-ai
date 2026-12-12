import type { SessionSummary, SummaryTask, TranscriptSegment } from './interface';

/**
 * The JSON value in a model's answer: the whole answer, a ```json fence, or the first `{…}` / `[…]` in it
 * @param text - the model's answer
 * @throws when no JSON can be read
 */
export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const candidates = [trimmed];
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence?.[1]) candidates.push(fence[1].trim());
  const objectStart = trimmed.search(/[[{]/);
  if (objectStart >= 0) {
    const closer = trimmed[objectStart] === '{' ? '}' : ']';
    const objectEnd = trimmed.lastIndexOf(closer);
    if (objectEnd > objectStart) candidates.push(trimmed.slice(objectStart, objectEnd + 1));
  }
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // Try the next form.
    }
  }
  throw new Error('The answer holds no JSON');
}

/**
 * Milliseconds of a timestamp the model wrote: `75`, `75.5`, `"01:15"`, `"1:01:15"`, `"01:15.500"`
 * @param value - seconds as a number, or `[H:]MM:SS[.mmm]`
 * @returns milliseconds, or null when it cannot be read
 */
export function parseTimestamp(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.round(value * 1000);
  }
  if (typeof value !== 'string') return null;
  const text = value.trim().replace(/^\[|\]$/g, '');
  if (/^\d+(\.\d+)?$/.test(text)) return Math.round(Number(text) * 1000);
  const parts = text.split(':');
  if (parts.length < 2 || parts.length > 3 || parts.some(part => !/^\d+(\.\d+)?$/.test(part))) return null;
  const seconds = parts.reduce((total, part) => total * 60 + Number(part), 0);
  return Math.round(seconds * 1000);
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Transcript segments of one chunk's answer, placed on the recording's timeline
 * @param answer - the model's answer: `{ "segments": [{ "start", "end", "text", "speaker"? }] }` or the bare list
 * @param offsetMs - where the chunk starts in the recording
 * @param chunkDurationMs - length of the chunk, to bound the timestamps
 * @throws when the answer holds no segment list
 */
export function parseTranscriptAnswer(answer: string, offsetMs: number, chunkDurationMs: number): TranscriptSegment[] {
  const json = extractJson(answer);
  const list = Array.isArray(json) ? json : (json as { segments?: unknown; })?.segments;
  if (!Array.isArray(list)) {
    throw new Error('The transcription answer has no "segments" list');
  }
  const segments: TranscriptSegment[] = [];
  // Chunk-relative end of the segment before, for a segment written without a start.
  let previousEnd = 0;
  for (const item of list) {
    if (typeof item !== 'object' || item === null) continue;
    const record = item as Record<string, unknown>;
    const text = asText(record.text);
    if (!text) continue;
    const start = Math.min(parseTimestamp(record.start) ?? previousEnd, chunkDurationMs);
    const end = Math.min(Math.max(parseTimestamp(record.end) ?? start, start), chunkDurationMs);
    previousEnd = end;
    const speaker = asText(record.speaker);
    segments.push({
      startMs: offsetMs + start,
      endMs: offsetMs + end,
      text,
      ...(speaker ? { speaker } : {})
    });
  }
  return segments.sort((a, b) => a.startMs - b.startMs);
}

/**
 * Joins the chunks' segments into one transcript, in time order
 * @param chunks - each chunk's segments, already on the recording's timeline
 */
export function mergeTranscripts(chunks: TranscriptSegment[][]): TranscriptSegment[] {
  return chunks.flat().sort((a, b) => a.startMs - b.startMs);
}

function asTextList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(item => asText(typeof item === 'object' && item !== null ? (item as { text?: unknown; }).text : item))
    .filter(Boolean);
}

function asTasks(value: unknown): SummaryTask[] {
  if (!Array.isArray(value)) return [];
  const tasks: SummaryTask[] = [];
  for (const item of value) {
    if (typeof item === 'string') {
      if (item.trim()) tasks.push({ text: item.trim() });
      continue;
    }
    if (typeof item !== 'object' || item === null) continue;
    const record = item as Record<string, unknown>;
    const text = asText(record.text ?? record.task);
    if (!text) continue;
    const owner = asText(record.owner);
    const due = asText(record.due);
    tasks.push({ text, ...(owner ? { owner } : {}), ...(due ? { due } : {}) });
  }
  return tasks;
}

/**
 * The summary's three sections from the model's answer
 * @param answer - `{ "keyPoints": [], "decisions": [], "tasks": [{ "text", "owner"?, "due"? }] }`
 * @throws when the answer is not such an object
 */
export function parseSummaryAnswer(answer: string): SessionSummary {
  const json = extractJson(answer);
  if (typeof json !== 'object' || json === null || Array.isArray(json)) {
    throw new Error('The summary answer is not an object');
  }
  const record = json as Record<string, unknown>;
  return {
    keyPoints: asTextList(record.keyPoints),
    decisions: asTextList(record.decisions),
    tasks: asTasks(record.tasks)
  };
}
