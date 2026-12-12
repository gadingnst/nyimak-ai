import createContentLocales from '@/packages/libs/I18n/locales';

const historyLocales = createContentLocales({
  pageTitle: { id: 'Riwayat' },
  countSuffix: { id: 'sesi tersimpan. Klik salah satu untuk baca transkrip & ringkasannya.' },
  countEmpty: { id: 'Belum ada sesi tersimpan.' },
  searchPlaceholder: { id: 'Cari judul atau isi transkrip' },
  noMatch: { id: 'Tidak ada sesi yang cocok.' },
  loading: { id: 'Memuat riwayat…' },
  loadFailed: { id: 'Riwayat tidak bisa dimuat.' },
  emptyTitle: { id: 'Belum ada yang disimak' },
  emptyBefore: { id: 'Buka side panel Nyimak AI di tab kuliah atau rapat, tekan' },
  emptyAction: { id: 'Mulai rekam' },
  emptyAfter: { id: ', dan transkrip pertamamu bakal muncul di sini.' },
  step1Title: { id: 'Buka Google Meet' },
  step1Hint: { id: 'atau kelas daring di tab mana pun' },
  step2Title: { id: 'Klik ikon Nyimak' },
  step2Hint: { id: 'di toolbar, lalu Mulai rekam' },
  step3Title: { id: 'Berhenti, tunggu sebentar' },
  step3Hint: { id: 'transkrip & ringkasan jadi' },
  tasks: { id: 'tugas' },
  open: { id: 'Buka' },
  noSummaryYet: { id: 'Ringkasan belum ada.' }
});

export default historyLocales;
