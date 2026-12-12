import createContentLocales from '@/packages/libs/I18n/locales';

const microphoneLocales = createContentLocales({
  pageTitle: { id: 'Izin mikrofon' },
  pageHint: { id: 'Chrome menanyakan izin mikrofon sekali untuk Nyimak AI. Setelah diizinkan, tab ini boleh ditutup.' },
  allow: { id: 'Izinkan mikrofon' },
  granted: { id: 'Mikrofon diizinkan. Kembali ke panel samping dan mulai rekam.' },
  denied: { id: 'Izin ditolak. Buka pengaturan situs ekstensi ini di Chrome untuk mengizinkan mikrofon.' }
});

export default microphoneLocales;
