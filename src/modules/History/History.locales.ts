import createContentLocales from '@/packages/libs/I18n/locales';

const historyLocales = createContentLocales({
  pageTitle: {
    id: 'Riwayat sesi'
  },
  loading: {
    id: 'Memuat riwayat…'
  },
  loadFailed: {
    id: 'Riwayat tidak bisa dimuat.'
  },
  emptyTitle: {
    id: 'Belum ada sesi'
  },
  emptyDescription: {
    id: 'Buka panel samping Nyimak AI di tab kuliah atau rapat, lalu mulai rekam.'
  },
  statusRecorded: {
    id: 'Terekam'
  },
  statusTranscribing: {
    id: 'Mentranskripsi'
  },
  statusTranscribed: {
    id: 'Selesai'
  },
  statusFailed: {
    id: 'Gagal'
  }
});

export default historyLocales;
