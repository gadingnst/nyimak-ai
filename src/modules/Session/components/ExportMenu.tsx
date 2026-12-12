import { ChevronDown, Copy, Download, FileCode, FileText } from 'lucide-react';
import { useState } from 'react';

import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { downloadTextFile } from '@/packages/utils/helpers/download';

import { getMarkdownFilename, sessionToMarkdown } from '../services/export-markdown';
import { getTextFilename, sessionToText } from '../services/export-txt';
import { summaryToText } from '../services/summary-text';
import sessionLocales from '../Session.locales';

export interface ExportMenuProps {
  session: SessionRecord;
}

function ExportMenu(_props: ExportMenuProps) {
  const { session } = _props;
  const language = useLanguage();
  const content = sessionLocales(language);
  const [isCopied, setCopied] = useState(false);

  // daisyUI's dropdown stays open while an item inside it has focus: blur closes it.
  const close = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  const exportAs = (filename: string, text: string, mimeType: string) => {
    downloadTextFile(filename, text, mimeType);
    close();
  };
  const copySummary = async() => {
    if (!session.summary) return;
    await navigator.clipboard.writeText(`${session.title}\n\n${summaryToText(session.summary, language)}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    close();
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="dropdown dropdown-end">
        <div
          tabIndex={0}
          role="button"
          data-testid="export-button"
          className="btn rounded-full border-2 border-ink bg-primary font-semibold text-primary-content shadow-pop"
        >
          <Download className="size-4" />
          {content.export}
          <ChevronDown className="size-4" />
        </div>
        <ul tabIndex={0} className="menu dropdown-content z-10 mt-2 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-soft">
          <li>
            <button type="button" data-testid="export-md" onClick={() => exportAs(getMarkdownFilename(session), sessionToMarkdown(session, language), 'text/markdown')}>
              <FileCode className="size-4" />
              <span>{content.exportMarkdown} <span className="text-xs text-ink-soft">.md</span></span>
            </button>
          </li>
          <li>
            <button type="button" data-testid="export-txt" onClick={() => exportAs(getTextFilename(session), sessionToText(session, language), 'text/plain')}>
              <FileText className="size-4" />
              <span>{content.exportText} <span className="text-xs text-ink-soft">.txt</span></span>
            </button>
          </li>
          <li className={session.summary ? undefined : 'menu-disabled'}>
            <button type="button" data-testid="copy-summary" disabled={!session.summary} onClick={() => void copySummary()}>
              <Copy className="size-4" />
              {content.copySummary}
            </button>
          </li>
        </ul>
      </div>
      {isCopied && <span role="status" className="text-xs font-semibold text-accent-content">{content.copied}</span>}
    </div>
  );
}

export default ExportMenu;
