import Card from '@/packages/components/base/Displays/Card';
import useLanguage from '@/packages/libs/I18n/useLanguage';

import ApiKeyForm from './components/ApiKeyForm';
import ModelSelect from './components/ModelSelect';
import settingsLocales from './Settings.locales';

function SettingsPage() {
  const content = settingsLocales(useLanguage());

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{content.pageTitle}</h1>
      <Card>
        <ApiKeyForm />
        <ModelSelect />
      </Card>
    </section>
  );
}

export default SettingsPage;
