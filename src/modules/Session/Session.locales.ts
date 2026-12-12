import createContentLocales from '@/packages/libs/I18n/locales';

const sessionLocales = createContentLocales({
  loading: {
    id: 'Memuat sesi…'
  },
  loadFailed: {
    id: 'Sesi tidak bisa dimuat.'
  },
  notFound: {
    id: 'Sesi tidak ditemukan.'
  },
  backToHistory: {
    id: 'Kembali ke riwayat'
  },
  date: {
    id: 'Tanggal'
  },
  duration: {
    id: 'Durasi'
  },
  summaryTitle: {
    id: 'Ringkasan'
  },
  summaryEmpty: {
    id: 'Belum ada ringkasan.'
  },
  summarize: {
    id: 'Buat ringkasan'
  },
  summarizeMissingApiKey: {
    id: 'Isi API key Gemini di Pengaturan dulu.'
  },
  summarizeNotImplemented: {
    id: 'Ringkasan dengan Gemini belum tersedia di versi ini.'
  },
  summarizeFailed: {
    id: 'Gagal membuat ringkasan. Coba lagi.'
  },
  transcriptTitle: {
    id: 'Transkrip'
  },
  transcriptEmpty: {
    id: 'Transkrip belum ada.'
  },
  export: {
    id: 'Ekspor'
  },
  exportMarkdown: {
    id: 'Markdown (.md)'
  },
  exportText: {
    id: 'Teks (.txt)'
  }
});

export default sessionLocales;
