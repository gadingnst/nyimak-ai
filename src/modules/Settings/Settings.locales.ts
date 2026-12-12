import createContentLocales from '@/packages/libs/I18n/locales';

const settingsLocales = createContentLocales({
  pageTitle: {
    id: 'Pengaturan'
  },
  apiKeyLabel: {
    id: 'API key Gemini'
  },
  apiKeyPlaceholder: {
    id: 'Tempel API key di sini'
  },
  apiKeyHint: {
    id: 'Kunci disimpan di browser ini (chrome.storage.local) dan dipakai langsung ke Gemini API, tanpa server perantara.'
  },
  apiKeyGet: {
    id: 'Buat API key di Google AI Studio'
  },
  showKey: {
    id: 'Tampilkan'
  },
  hideKey: {
    id: 'Sembunyikan'
  },
  save: {
    id: 'Simpan'
  },
  saved: {
    id: 'Tersimpan'
  },
  modelLabel: {
    id: 'Model Gemini'
  },
  modelHint: {
    id: 'Dipakai untuk transkripsi dan ringkasan.'
  }
});

export default settingsLocales;
