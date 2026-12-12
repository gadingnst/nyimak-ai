import { Check, Pencil, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import useLanguage from '@/packages/libs/I18n/useLanguage';

import sessionLocales from '../Session.locales';

export interface SessionTitleProps {
  title: string;
  onRename: (title: string) => Promise<void>;
}

/** The session's title, with a pencil to rename it. */
function SessionTitle(_props: SessionTitleProps) {
  const { title, onRename } = _props;
  const content = sessionLocales(useLanguage());
  const [draft, setDraft] = useState<string | null>(null);

  const onSubmit = async(event: FormEvent) => {
    event.preventDefault();
    const next = draft?.trim();
    if (next && next !== title) await onRename(next);
    setDraft(null);
  };

  if (draft !== null) {
    return (
      <form className="flex items-center gap-2" onSubmit={event => void onSubmit(event)}>
        <input
          autoFocus
          data-testid="title-input"
          className="input input-lg w-[min(36rem,100%)] rounded-field border-base-300 bg-base-200 font-display text-2xl font-semibold"
          value={draft}
          aria-label={content.rename}
          onChange={event => setDraft(event.target.value)}
        />
        <button type="submit" className="btn btn-circle btn-sm" aria-label={content.save}><Check className="size-4" /></button>
        <button type="button" className="btn btn-circle btn-ghost btn-sm" aria-label={content.cancel} onClick={() => setDraft(null)}><X className="size-4" /></button>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <h1 data-testid="session-title" className="font-display text-[32px] font-semibold leading-tight">{title}</h1>
      <button type="button" className="btn btn-circle btn-ghost btn-sm text-ink-soft" aria-label={content.rename} onClick={() => setDraft(title)}>
        <Pencil className="size-4" />
      </button>
    </div>
  );
}

export default SessionTitle;
