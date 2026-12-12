import type { I18nLocales } from '@/packages/libs/I18n/interface';
import type { SessionSummary, SummaryTask } from '@/packages/libs/Transcription/interface';

import sessionLocales from '../Session.locales';

/** A task with its owner and due date after it: `Kumpulkan ERD (Semua mahasiswa · Senin)`. */
export function formatTask(task: SummaryTask): string {
  const detail = [task.owner, task.due].filter(Boolean).join(' · ');
  return detail ? `${task.text} (${detail})` : task.text;
}

/**
 * The summary's three sections as plain lines, for the clipboard and the .txt export
 * @param summary - the summary
 * @param language - language of the headings
 */
export function summaryToText(summary: SessionSummary, language: I18nLocales): string {
  const content = sessionLocales(language);
  const section = (title: string, items: string[], none: string) => [
    `${title}:`,
    ...(items.length > 0 ? items.map(item => `- ${item}`) : [`- ${none}`])
  ];
  return [
    ...section(content.keyPoints, summary.keyPoints, content.noneKeyPoints),
    '',
    ...section(content.decisions, summary.decisions, content.noneDecisions),
    '',
    ...section(content.tasks, summary.tasks.map(formatTask), content.noneTasks)
  ].join('\n');
}
