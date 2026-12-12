import { AudioLines } from 'lucide-react';

import useLanguage from '@/packages/libs/I18n/useLanguage';

import historyLocales from '../History.locales';

function EmptyState() {
  const content = historyLocales(useLanguage());

  return (
    <div className="flex flex-col items-center gap-2 rounded-box border border-dashed border-base-300 p-10 text-center">
      <AudioLines className="h-10 w-10 text-base-content/40" />
      <h2 className="font-semibold">{content.emptyTitle}</h2>
      <p className="max-w-sm text-sm text-base-content/60">{content.emptyDescription}</p>
    </div>
  );
}

export default EmptyState;
