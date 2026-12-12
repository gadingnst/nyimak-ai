import type { I18nLocales } from '@/packages/libs/I18n/interface';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { formatDuration } from '@/packages/utils/helpers/duration';
import { slugify } from '@/packages/utils/helpers/string';
import { formatDateTime, formatOffset } from '@/packages/utils/helpers/timestamp';

import sessionLocales from '../Session.locales';
import { formatTask } from './summary-text';

/**
 * Session as Markdown: title, date, duration, the summary's three sections, then the transcript
 * @param session - session to export
 * @param language - language of the labels
 */
export function sessionToMarkdown(session: SessionRecord, language: I18nLocales): string {
  const content = sessionLocales(language);
  const transcript = session.transcript.length > 0
    ? session.transcript.map(segment => `- **${formatOffset(segment.startMs)}** ${segment.speaker ? `**${segment.speaker}:** ` : ''}${segment.text}`)
    : [`_${content.transcriptEmpty}_`];
  const list = (items: string[], none: string) => (items.length > 0 ? items.map(item => `- ${item}`) : [`_${none}_`]);
  const summary = session.summary
    ? [
      `### ${content.keyPoints}`, '', ...list(session.summary.keyPoints, content.noneKeyPoints), '',
      `### ${content.decisions}`, '', ...list(session.summary.decisions, content.noneDecisions), '',
      `### ${content.tasks}`, '',
      ...(session.summary.tasks.length > 0 ? session.summary.tasks.map(task => `- [ ] ${formatTask(task)}`) : [`_${content.noneTasks}_`])
    ]
    : [`_${content.summaryEmpty}_`];

  return [
    `# ${session.title}`,
    '',
    `- ${content.date}: ${formatDateTime(session.createdAt, getLanguageTag(language))}`,
    `- ${content.duration}: ${formatDuration(session.durationMs)}`,
    '',
    `## ${content.summaryTitle}`,
    '',
    ...summary,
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
