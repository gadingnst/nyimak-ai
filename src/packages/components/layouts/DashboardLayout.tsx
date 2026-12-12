import { Link, Outlet } from '@tanstack/react-router';
import { History, Settings } from 'lucide-react';

import useLanguage from '@/packages/libs/I18n/useLanguage';

import dashboardLayoutLocales from './DashboardLayout.locales';

function DashboardLayout() {
  const content = dashboardLayoutLocales(useLanguage());

  return (
    <div className="min-h-screen bg-base-100 text-base-content">
      <header className="navbar border-b border-base-300 px-4">
        <span className="flex-1 text-lg font-bold">{content.appName}</span>
        <nav className="flex gap-1">
          <Link
            to="/"
            className="btn btn-ghost btn-sm"
            activeProps={{ className: 'btn-active' }}
            activeOptions={{ exact: true }}
          >
            <History className="h-4 w-4" />
            {content.history}
          </Link>
          <Link
            to="/settings"
            className="btn btn-ghost btn-sm"
            activeProps={{ className: 'btn-active' }}
          >
            <Settings className="h-4 w-4" />
            {content.settings}
          </Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-3xl p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
