import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { HardDrive, History, Settings } from 'lucide-react';
import useSWR from 'swr';

import NyimakMark from '@/packages/components/base/Brand/NyimakMark';
import Wordmark from '@/packages/components/base/Brand/Wordmark';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import { getStorageUsage } from '@/packages/libs/Storage/usage';
import { formatBytes } from '@/packages/utils/helpers/bytes';

import dashboardLayoutLocales from './DashboardLayout.locales';

const NAV_CLASS = 'flex items-center gap-3 rounded-field px-3.5 py-2.5 text-[15px] font-semibold';
const NAV_IDLE = 'text-ink-soft hover:bg-base-100/60';
const NAV_ACTIVE = 'bg-base-100 text-base-content shadow-soft';

function DashboardLayout() {
  const language = useLanguage();
  const content = dashboardLayoutLocales(language);
  const pathname = useRouterState({ select: state => state.location.pathname });
  const { data: usage } = useSWR(['storage:usage', pathname], () => getStorageUsage());
  const isHistory = pathname === '/' || pathname.startsWith('/session');

  return (
    <div className="flex min-h-screen bg-base-100 text-base-content antialiased">
      <aside className="sticky top-0 flex h-screen w-[248px] shrink-0 flex-col gap-6 border-r border-base-300 bg-base-200 p-5">
        <Link to="/" className="flex items-center gap-2.5 px-1">
          <NyimakMark className="size-10" />
          <Wordmark className="text-[24px]" />
        </Link>
        <nav className="flex flex-col gap-1">
          <Link to="/" className={`${NAV_CLASS} ${isHistory ? NAV_ACTIVE : NAV_IDLE}`}>
            <History className="size-[18px]" />
            {content.history}
          </Link>
          <Link to="/settings" className={`${NAV_CLASS} ${pathname === '/settings' ? NAV_ACTIVE : NAV_IDLE}`}>
            <Settings className="size-[18px]" />
            {content.settings}
          </Link>
        </nav>
        <div className="mt-auto rounded-box bg-mint p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold"><HardDrive className="size-4" />{content.storedLocally}</p>
          <p className="mt-1 text-[13px] leading-snug text-accent-content">
            {content.storedLocallyHint}
            {usage && ` ${usage.sessions} ${content.sessions} · ${formatBytes(usage.bytes, getLanguageTag(language))}`}
          </p>
        </div>
      </aside>
      <main className="min-w-0 flex-1 bg-base-100">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
