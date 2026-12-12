import createContentLocales from '@/packages/libs/I18n/locales';

const dashboardLayoutLocales = createContentLocales({
  history: { id: 'Riwayat' },
  settings: { id: 'Pengaturan' },
  storedLocally: { id: 'Disimpan lokal' },
  storedLocallyHint: { id: 'Rekaman & transkrip cuma ada di browser ini.' },
  sessions: { id: 'sesi' }
});

export default dashboardLayoutLocales;
