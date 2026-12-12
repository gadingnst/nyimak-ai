import createContentLocales from '@/packages/libs/I18n/locales';

const notFoundLocales = createContentLocales({
  title: {
    id: 'Halaman tidak ditemukan'
  },
  backToHistory: {
    id: 'Kembali ke riwayat'
  }
});

export default notFoundLocales;
