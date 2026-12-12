import createContentLocales from './locales';

/** Texts several modules share: unit abbreviations and session statuses. */
const commonLocales = createContentLocales({
  unitHours: { id: 'j' },
  unitMinutes: { id: 'm' },
  unitSeconds: { id: 'd' },
  statusRecorded: { id: 'Belum diproses' },
  statusProcessing: { id: 'Memproses' },
  statusDone: { id: 'Selesai' },
  statusFailed: { id: 'Gagal' },
  sourceTab: { id: 'Audio tab' },
  sourceMic: { id: 'Mikrofon' },
  untitled: { id: 'Sesi tanpa judul' }
});

export default commonLocales;
