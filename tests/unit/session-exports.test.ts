import { describe, expect, it } from 'vitest';

import { filterSessions } from '@/modules/History/services/filter-sessions';
import { getMarkdownFilename, sessionToMarkdown } from '@/modules/Session/services/export-markdown';
import { getTextFilename, sessionToText } from '@/modules/Session/services/export-txt';
import { summaryToText } from '@/modules/Session/services/summary-text';
import { pickDefaultModel } from '@/modules/Settings/services/pick-default-model';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { formatBytes } from '@/packages/utils/helpers/bytes';
import { formatDuration, formatDurationShort } from '@/packages/utils/helpers/duration';

const session: SessionRecord = {
  id: 'abc',
  title: 'Basis Data – Normalisasi 3NF',
  createdAt: Date.UTC(2025, 11, 3, 12, 0),
  durationMs: 75 * 60_000,
  sizeBytes: 18_000_000,
  sources: { tab: true, mic: true },
  tabHost: 'meet.google.com',
  status: 'done',
  transcript: [
    { startMs: 0, endMs: 4_000, text: 'Selamat malam.' },
    { startMs: 3_725_000, endMs: 3_730_000, text: 'Tugas ERD dikumpulkan Senin.', speaker: 'Dosen' }
  ],
  transcriptComplete: true,
  summary: {
    keyPoints: ['Normalisasi sampai 3NF.'],
    decisions: [],
    tasks: [{ text: 'Kumpulkan ERD', owner: 'Semua mahasiswa', due: 'Senin' }]
  },
  transcriptionModel: 'gemini-flash',
  summaryModel: 'haiku',
  error: null
};

describe('sessionToMarkdown', () => {
  it('has the three summary sections and a timestamped transcript', () => {
    const markdown = sessionToMarkdown(session, 'id');
    expect(markdown).toContain('# Basis Data – Normalisasi 3NF');
    expect(markdown).toContain('- Durasi: 1:15:00');
    expect(markdown).toContain('### Poin penting\n\n- Normalisasi sampai 3NF.');
    expect(markdown).toContain('### Keputusan\n\n_Tidak ada keputusan._');
    expect(markdown).toContain('### Tugas\n\n- [ ] Kumpulkan ERD (Semua mahasiswa · Senin)');
    expect(markdown).toContain('- **[00:00]** Selamat malam.');
    expect(markdown).toContain('- **[1:02:05]** **Dosen:** Tugas ERD dikumpulkan Senin.');
  });

  it('says when there is no summary or transcript yet', () => {
    const markdown = sessionToMarkdown({ ...session, summary: null, transcript: [] }, 'id');
    expect(markdown).toContain('_Belum ada ringkasan._');
    expect(markdown).toContain('_Transkrip belum ada._');
  });
});

describe('sessionToText', () => {
  it('has the summary as plain lines and the transcript', () => {
    const text = sessionToText(session, 'id');
    expect(text).toContain('RINGKASAN\nPoin penting:\n- Normalisasi sampai 3NF.');
    expect(text).toContain('Tugas:\n- Kumpulkan ERD (Semua mahasiswa · Senin)');
    expect(text).toContain('[1:02:05] Dosen: Tugas ERD dikumpulkan Senin.');
  });
});

describe('filenames', () => {
  it('slugify the title, or fall back to the id', () => {
    expect(getMarkdownFilename(session)).toBe('basis-data-normalisasi-3nf.md');
    expect(getTextFilename({ ...session, title: '???' })).toBe('abc.txt');
  });
});

describe('summaryToText', () => {
  it('lists every section, with a line for an empty one', () => {
    expect(summaryToText(session.summary!, 'id')).toBe([
      'Poin penting:', '- Normalisasi sampai 3NF.', '',
      'Keputusan:', '- Tidak ada keputusan.', '',
      'Tugas:', '- Kumpulkan ERD (Semua mahasiswa · Senin)'
    ].join('\n'));
  });
});

describe('filterSessions', () => {
  it('matches every word in the title, transcript or summary', () => {
    const other = { ...session, id: 'x', title: 'Rapat tim', transcript: [], summary: null };
    expect(filterSessions([session, other], 'erd senin').map(item => item.id)).toEqual(['abc']);
    expect(filterSessions([session, other], 'RAPAT').map(item => item.id)).toEqual(['x']);
    expect(filterSessions([session, other], '  ')).toHaveLength(2);
  });
});

describe('pickDefaultModel', () => {
  const models = ['antigravity:gemini-3-flash', 'claude-haiku-4-5', 'gpt-5-mini'];
  it('prefers Gemini Flash for audio and a small model for the summary', () => {
    expect(pickDefaultModel(models, 'transcription')).toBe('antigravity:gemini-3-flash');
    expect(pickDefaultModel(models, 'summary')).toBe('claude-haiku-4-5');
    expect(pickDefaultModel(['only'], 'transcription')).toBe('only');
    expect(pickDefaultModel([], 'summary')).toBe('');
  });
});

describe('format helpers', () => {
  it('format durations and sizes', () => {
    expect(formatDuration(65_000)).toBe('01:05');
    expect(formatDurationShort(92 * 60_000, { hours: 'j', minutes: 'm', seconds: 'd' })).toBe('1 j 32 m');
    expect(formatDurationShort(35_000, { hours: 'j', minutes: 'm', seconds: 'd' })).toBe('35 d');
    expect(formatBytes(87 * 1024 * 1024)).toBe('87 MB');
    expect(formatBytes(1536)).toBe('1,5 KB');
  });
});
