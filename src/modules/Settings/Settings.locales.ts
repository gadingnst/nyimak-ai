import createContentLocales from '@/packages/libs/I18n/locales';

const settingsLocales = createContentLocales({
  pageTitle: { id: 'Pengaturan' },
  pageHint: { id: 'Nyimak AI memakai API kompatibel OpenAI pilihanmu. Kunci API disimpan di browser ini saja.' },
  connectionTitle: { id: 'Koneksi API' },
  connectionHint: { id: 'Endpoint apa saja yang kompatibel dengan OpenAI: OpenAI, OpenRouter, atau gateway seperti Nougate.' },
  baseUrlLabel: { id: 'Base URL' },
  baseUrlHint: { id: 'Sampai versi API, misalnya …/v1. Daftar model diambil dari {base}/models.' },
  apiKeyLabel: { id: 'API key' },
  apiKeyPlaceholder: { id: 'Tempel API key di sini' },
  showKey: { id: 'Tampilkan kunci' },
  hideKey: { id: 'Sembunyikan kunci' },
  check: { id: 'Cek koneksi' },
  checking: { id: 'Mengecek…' },
  save: { id: 'Simpan' },
  saved: { id: 'Tersimpan' },
  valid: { id: 'Koneksi valid' },
  validModels: { id: 'model tersedia' },
  checkedAt: { id: 'dicek' },
  invalid: { id: 'Koneksi gagal:' },
  missingFields: { id: 'Isi Base URL dan API key dulu.' },
  modelsTitle: { id: 'Model' },
  modelsHint: { id: 'Transkripsi butuh model yang menerima audio (input_audio), misalnya keluarga Gemini. Ringkasan bisa memakai model teks apa saja.' },
  transcriptionModel: { id: 'Model transkripsi' },
  summaryModel: { id: 'Model ringkasan' },
  chooseModel: { id: 'Pilih model' },
  checkFirst: { id: 'Cek koneksi dulu untuk memuat daftar model.' },
  privacy: { id: 'Audio dikirim ke Base URL di atas hanya saat membuat transkrip. Riwayat tetap di perangkat ini.' }
});

export default settingsLocales;
