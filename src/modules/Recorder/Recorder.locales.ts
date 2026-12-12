import createContentLocales from '@/packages/libs/I18n/locales';

const recorderLocales = createContentLocales({
  appName: {
    id: 'Nyimak AI'
  },
  statusIdle: {
    id: 'Siap merekam'
  },
  statusStarting: {
    id: 'Memulai…'
  },
  statusRecording: {
    id: 'Merekam'
  },
  statusStopping: {
    id: 'Menghentikan…'
  },
  statusError: {
    id: 'Gagal'
  },
  duration: {
    id: 'Durasi'
  },
  sources: {
    id: 'Sumber suara'
  },
  sourceTab: {
    id: 'Audio tab'
  },
  sourceMic: {
    id: 'Mikrofon'
  },
  start: {
    id: 'Mulai rekam'
  },
  stop: {
    id: 'Berhenti'
  },
  errorNoSource: {
    id: 'Pilih minimal satu sumber suara.'
  },
  errorCaptureFailed: {
    id: 'Gagal mulai merekam. Coba lagi.'
  },
  errorUnreachable: {
    id: 'Latar belakang ekstensi tidak menjawab. Muat ulang ekstensi.'
  },
  recentTitle: {
    id: 'Rekaman terakhir'
  },
  recentEmpty: {
    id: 'Belum ada rekaman.'
  },
  viewAll: {
    id: 'Lihat semua riwayat'
  },
  settings: {
    id: 'Pengaturan'
  }
});

export default recorderLocales;
