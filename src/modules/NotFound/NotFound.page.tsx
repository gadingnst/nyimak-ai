import { Link } from '@tanstack/react-router';

import useLanguage from '@/packages/libs/I18n/useLanguage';

import notFoundLocales from './NotFound.locales';

function NotFoundPage() {
  const content = notFoundLocales(useLanguage());

  return (
    <section className="flex flex-col items-start gap-3">
      <h1 className="text-2xl font-bold">{content.title}</h1>
      <Link to="/" className="link link-primary">{content.backToHistory}</Link>
    </section>
  );
}

export default NotFoundPage;
