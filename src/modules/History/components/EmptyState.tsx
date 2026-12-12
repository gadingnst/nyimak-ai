import cn from '@/designs/utils/cn';
import NyimakMark from '@/packages/components/base/Brand/NyimakMark';
import useLanguage from '@/packages/libs/I18n/useLanguage';

import historyLocales from '../History.locales';

function EmptyState() {
  const content = historyLocales(useLanguage());
  const steps = [
    ['1', content.step1Title, content.step1Hint, 'bg-peach'],
    ['2', content.step2Title, content.step2Hint, 'bg-lilac'],
    ['3', content.step3Title, content.step3Hint, 'bg-mint']
  ];

  return (
    <div data-testid="history-empty" className="mt-10 flex flex-col items-center rounded-box border-2 border-dashed border-base-300 bg-base-200/50 px-10 py-16 text-center">
      <div className="animate-bob"><NyimakMark className="size-28" animated /></div>
      <h2 className="mt-6 font-display text-3xl font-semibold">{content.emptyTitle}</h2>
      <p className="mt-2 max-w-md text-ink-soft">
        {content.emptyBefore} <b className="text-ink">{content.emptyAction}</b>{content.emptyAfter}
      </p>
      <ol className="mt-8 grid gap-4 text-left lg:grid-cols-3">
        {steps.map(([number, title, hint, tint]) => (
          <li key={number} className="flex w-60 items-start gap-3 rounded-box bg-base-100 p-4 shadow-soft">
            <span className={cn(['grid size-8 shrink-0 place-items-center rounded-full font-display font-semibold', tint])}>{number}</span>
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-xs text-ink-soft">{hint}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default EmptyState;
