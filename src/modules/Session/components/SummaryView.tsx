import { Gavel, Lightbulb, ListChecks } from 'lucide-react';
import type { ReactNode } from 'react';

import cn from '@/designs/utils/cn';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { SessionRecord } from '@/packages/libs/Storage/interface';

import sessionLocales from '../Session.locales';

interface SectionProps {
  icon: ReactNode;
  title: string;
  tint: string;
  testId: string;
  children: ReactNode;
}

function Section(_props: SectionProps) {
  const { icon, title, tint, testId, children } = _props;
  return (
    <section data-testid={testId} className={cn(['rounded-box p-4', tint])}>
      <h3 className="mb-2 flex items-center gap-2 font-display text-base font-semibold">{icon}{title}</h3>
      {children}
    </section>
  );
}

function Bullets(_props: { items: string[]; none: string; }) {
  const { items, none } = _props;
  if (items.length === 0) return <p className="text-sm text-ink-soft">{none}</p>;
  return (
    <ul className="flex flex-col gap-1.5 text-sm leading-snug">
      {items.map((item, index) => (
        <li key={index} className="flex gap-2">
          <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-ink" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export interface SummaryViewProps {
  session: SessionRecord;
}

function SummaryView(_props: SummaryViewProps) {
  const { session } = _props;
  const content = sessionLocales(useLanguage());
  const { summary } = session;

  return (
    <aside className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold">{content.summaryTitle}</h2>
        {summary && session.summaryModel && (
          <span className="truncate text-xs text-ink-soft">{content.summaryBy} {session.summaryModel}</span>
        )}
      </div>
      {!summary ? (
        <p className="rounded-box bg-base-200 p-4 text-sm text-ink-soft">{content.summaryEmpty}</p>
      ) : (
        <>
          <Section testId="summary-key-points" icon={<Lightbulb className="size-[18px]" />} title={content.keyPoints} tint="bg-butter">
            <Bullets items={summary.keyPoints} none={content.noneKeyPoints} />
          </Section>
          <Section testId="summary-decisions" icon={<Gavel className="size-[18px]" />} title={content.decisions} tint="bg-lilac">
            <Bullets items={summary.decisions} none={content.noneDecisions} />
          </Section>
          <Section testId="summary-tasks" icon={<ListChecks className="size-[18px]" />} title={content.tasks} tint="bg-mint">
            {summary.tasks.length === 0 ? (
              <p className="text-sm text-ink-soft">{content.noneTasks}</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm leading-snug">
                {summary.tasks.map((task, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <input type="checkbox" className="checkbox checkbox-sm mt-0.5 border-ink/40 bg-base-100" aria-label={task.text} />
                    <span className="flex-1">
                      {task.text}
                      {(task.owner || task.due) && (
                        <span className="mt-0.5 block text-xs text-ink-soft">{[task.owner, task.due].filter(Boolean).join(' · ')}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
    </aside>
  );
}

export default SummaryView;
