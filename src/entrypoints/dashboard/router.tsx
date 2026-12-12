import { createHashHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router';

import HistoryPage from '@/modules/History/History.page';
import MicrophonePage from '@/modules/Microphone/Microphone.page';
import NotFoundPage from '@/modules/NotFound/NotFound.page';
import SessionPage from '@/modules/Session/Session.page';
import SettingsPage from '@/modules/Settings/Settings.page';
import DashboardLayout from '@/packages/components/layouts/DashboardLayout';

const rootRoute = createRootRoute({
  component: DashboardLayout,
  notFoundComponent: NotFoundPage
});

const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HistoryPage
});

const sessionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/session/$id',
  component: SessionRoute
});

const microphoneRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mic',
  component: MicrophonePage
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage
});

/** Hands the route's `$id` to the page, so modules stay independent of the route tree. */
function SessionRoute() {
  const { id } = sessionRoute.useParams();
  return <SessionPage id={id} />;
}

const routeTree = rootRoute.addChildren([historyRoute, sessionRoute, settingsRoute, microphoneRoute]);

// Hash history: extension pages are files (`dashboard.html`), so routes live after the `#`.
const router = createRouter({ routeTree, history: createHashHistory() });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default router;
