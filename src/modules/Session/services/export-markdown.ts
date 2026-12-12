import type { I18nLocales } from '@/packages/libs/I18n/interface';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { formatDuration } from '@/packages/utils/helpers/duration';
import { slugify } from '@/packages/utils/helpers/string';
import { formatDateTime, formatOffset } from '@/packages/utils/helpers/timestamp';

import sessionLocales from '../Session.locales';

/**
 * Session as Markdown: title, date, duration, summary, then the transcript line by line
 * @param session - session to export
 * @param language - language of the labels
 */
export function sessionToMarkdown(session: SessionRecord, language: I18nLocales): string {
  const content = sessionLocales(language);
  const transcript = session.transcript.length > 0
    ? session.transcript.map(segment => `- **${formatOffset(segment.startMs)}** ${segment.text}`)
    : [`_${content.transcriptEmpty}_`];

  return [
    `# ${session.title}`,
    '',
    `- ${content.date}: ${formatDateTime(session.createdAt, getLanguageTag(language))}`,
    `- ${content.duration}: ${formatDuration(session.durationMs)}`,
    '',
    `## ${content.summaryTitle}`,
    '',
    session.summary ?? `_${content.summaryEmpty}_`,
    '',
    `## ${content.transcriptTitle}`,
    '',
    ...transcript,
    ''
  ].join('\n');
}

export function getMarkdownFilename(session: SessionRecord): string {
  return `${slugify(session.title) || session.id}.md`;
}
