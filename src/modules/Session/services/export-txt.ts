import type { I18nLocales } from '@/packages/libs/I18n/interface';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { formatDuration } from '@/packages/utils/helpers/duration';
import { slugify } from '@/packages/utils/helpers/string';
import { formatDateTime, formatOffset } from '@/packages/utils/helpers/timestamp';

import sessionLocales from '../Session.locales';
import { summaryToText } from './summary-text';

/**
 * Session as plain text: title, date, duration, the summary's three sections, then the transcript
 * @param session - session to export
 * @param language - language of the labels
 */
export function sessionToText(session: SessionRecord, language: I18nLocales): string {
  const content = sessionLocales(language);
  const transcript = session.transcript.length > 0
    ? session.transcript.map(segment => `${formatOffset(segment.startMs)} ${segment.speaker ? `${segment.speaker}: ` : ''}${segment.text}`)
    : [content.transcriptEmpty];

  return [
    session.title,
    `${content.date}: ${formatDateTime(session.createdAt, getLanguageTag(language))}`,
    `${content.duration}: ${formatDuration(session.durationMs)}`,
    '',
    content.summaryTitle.toUpperCase(),
    session.summary ? summaryToText(session.summary, language) : content.summaryEmpty,
    '',
    content.transcriptTitle.toUpperCase(),
    ...transcript,
    ''
  ].join('\n');
}

export function getTextFilename(session: SessionRecord): string {
  return `${slugify(session.title) || session.id}.txt`;
}
