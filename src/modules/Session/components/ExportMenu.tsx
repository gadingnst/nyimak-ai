import { Download } from 'lucide-react';

import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { downloadTextFile } from '@/packages/utils/helpers/download';

import { getMarkdownFilename, sessionToMarkdown } from '../services/export-markdown';
import { getTextFilename, sessionToText } from '../services/export-txt';
import sessionLocales from '../Session.locales';

export interface ExportMenuProps {
  session: SessionRecord;
}

function ExportMenu(_props: ExportMenuProps) {
  const { session } = _props;
  const language = useLanguage();
  const content = sessionLocales(language);

  // daisyUI's dropdown stays open while an item inside it has focus: blur closes it.
  const exportAs = (filename: string, text: string, mimeType: string) => {
    downloadTextFile(filename, text, mimeType);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  return (
    <div className="dropdown dropdown-end">
      <div tabIndex={0} role="button" className="btn btn-sm">
        <Download className="h-4 w-4" />
        {content.export}
      </div>
      <ul tabIndex={0} className="menu dropdown-content z-10 w-48 rounded-box bg-base-200 p-2 shadow">
        <li>
          <button
            type="button"
            onClick={() => exportAs(getMarkdownFilename(session), sessionToMarkdown(session, language), 'text/markdown')}
          >
            {content.exportMarkdown}
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => exportAs(getTextFilename(session), sessionToText(session, language), 'text/plain')}
          >
            {content.exportText}
          </button>
        </li>
      </ul>
    </div>
  );
}

export default ExportMenu;
