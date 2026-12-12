import { formatDuration } from '@/packages/utils/helpers/duration';

import type { TranscriptSegment } from './interface';

/**
 * Instruction sent with each audio chunk. Timestamps are asked relative to the chunk; the app moves
 * them onto the recording's timeline.
 * @param chunkDurationMs - length of the chunk
 */
export function buildTranscriptionPrompt(chunkDurationMs: number): string {
  return [
    'Transcribe this audio recording of an online lecture or meeting, word for word, in the language spoken',
    '(usually Indonesian). Do not translate and do not summarise.',
    `The audio is ${formatDuration(chunkDurationMs)} long (MM:SS). Split it into segments of one or two sentences.`,
    'Give each segment its start and end time in seconds from the start of THIS audio, as numbers.',
    'Add "speaker" only when the speaker is clearly identifiable (for example "Dosen", or a name said aloud).',
    'Answer with JSON only, no prose and no code fence, in this form:',
    '{"segments":[{"start":0,"end":4.2,"text":"..."}]}',
    'If nothing is spoken, answer {"segments":[]}.'
  ].join('\n');
}

/** How a transcript is shown to the summary model: one `[MM:SS] text` line per segment. */
export function transcriptToPromptText(transcript: TranscriptSegment[]): string {
  return transcript
    .map(segment => `[${formatDuration(segment.startMs)}] ${segment.speaker ? `${segment.speaker}: ` : ''}${segment.text}`)
    .join('\n');
}

export const SUMMARY_SYSTEM_PROMPT = [
  'You summarise transcripts of online lectures and meetings for the person who attended.',
  'Write in the language of the transcript (usually Indonesian), short and concrete.',
  'Answer with JSON only, no prose and no code fence, in this form:',
  '{"keyPoints":["..."],"decisions":["..."],"tasks":[{"text":"...","owner":"...","due":"..."}]}',
  '- keyPoints: the main points or material, 3 to 8 items.',
  '- decisions: what was decided or agreed (rules, dates, choices). Empty list if none.',
  '- tasks: assignments or follow-ups. "owner" and "due" only when the transcript says them. Empty list if none.',
  'Use only what is in the transcript. Do not invent anything.'
].join('\n');
