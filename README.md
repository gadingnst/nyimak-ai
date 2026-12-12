# Nyimak AI

Ekstensi Chrome/Edge (Manifest V3) untuk menyimak kuliah atau rapat daring. Nyimak AI merekam audio tab dan mikrofon, menyimpan rekamannya di browser, lalu membuat transkrip bertimestamp dan ringkasan (Poin penting, Keputusan, Tugas) lewat API kompatibel OpenAI yang diatur pengguna sendiri: OpenAI, OpenRouter, atau gateway seperti Nougate. Tidak ada server perantara. Riwayat sesi tersimpan lokal dan bisa diekspor ke Markdown atau TXT.

Proyek mata kuliah IF702 PPPTIK.

## Tangkapan layar

Diambil dari uji end-to-end yang dijalankan ke API sungguhan (`gemini-3-flash` untuk transkripsi dan ringkasan). Isi transkrip dan ringkasannya adalah hasil model, bukan data contoh.

| Siap merekam | Sedang merekam | Membuat transkrip |
|---|---|---|
| ![Panel samping siap merekam](docs/screenshots/panel-siap.png) | ![Panel samping sedang merekam](docs/screenshots/panel-rekam.png) | ![Panel samping membuat transkrip](docs/screenshots/panel-proses.png) |

**Halaman sesi:** transkrip bertimestamp dan ringkasan (Poin penting, Keputusan, Tugas).

![Halaman sesi](docs/screenshots/sesi.png)

**Riwayat**

![Halaman riwayat](docs/screenshots/riwayat.png)

**Pengaturan**

![Halaman pengaturan](docs/screenshots/pengaturan.png)

## Cara kerja

1. Panel samping memulai rekaman. Background service worker memegang status rekaman (disalin ke `storage.session`), meminta stream audio tab lewat `tabCapture`, lalu membuka offscreen document.
2. Offscreen document mencampur audio tab dan mikrofon dengan Web Audio (audio tab tetap terdengar), merekam WebM/Opus per file 5 menit, dan menyimpannya di IndexedDB.
3. Setelah berhenti, offscreen document mendekode tiap file ke WAV 16 kHz mono, memotongnya per 2,5 menit, dan mengirim tiap potongan sebagai `input_audio` ke `POST {base}/chat/completions`. Potongan yang gagal dicoba ulang sampai tiga kali; timestamp disambung jadi satu garis waktu.
4. Transkrip lengkap dikirim ke model ringkasan, yang menjawab JSON berisi tiga bagian: poin penting, keputusan, dan tugas.

Transkripsi butuh model yang menerima audio lewat `input_audio` (misalnya keluarga Gemini). Ringkasan bisa memakai model teks apa saja.

## Stack

- [WXT](https://wxt.dev) + React + TypeScript
- Tailwind CSS v4 + daisyUI 5 (tema `nyimak` dan `nyimak-dark` dari mockup desain), font Fredoka dan Plus Jakarta Sans dibundel lokal, ikon lucide-react
- swr + swr-global-state (pengaturan disimpan di `chrome.storage.local`)
- TanStack Router (dasbor, hash history)
- idb (IndexedDB untuk sesi dan audio)
- Vitest dan Playwright untuk pengujian
- Bun

## Struktur

```
src/
  entrypoints/  background, offscreen, sidepanel, dashboard: hanya memasang, tanpa logika
  modules/      Recorder, History, Session, Settings, Microphone: satu modul tidak mengimpor modul lain
  packages/     components, hooks, libs (OpenAI, Transcription, Audio, Processing, Recorder, Storage, ...), utils
  configs/      ai, recorder, envs
  designs/      globals.css, font, logo
tests/unit/     uji Vitest
e2e/            uji end-to-end Playwright, mock API, dan klip suara uji
```

- Status perekaman dimiliki background service worker dan dibaca halaman lewat Messaging, tidak lewat global store.
- Semua teks antarmuka berbahasa Indonesia lewat file `*.locales.ts`.
- API key disimpan di `chrome.storage.local` perangkat ini dan hanya dikirim ke Base URL yang diatur.

## Pengembangan

Butuh Bun 1.2 atau lebih baru dan Node.js 22 atau lebih baru.

```bash
bun install
bun run dev        # membuka Chrome dengan ekstensi terpasang, muat ulang otomatis
bun run build      # hasil build di .output/chrome-mv3
bun run zip        # arsip .zip dari hasil build
bun run lint
bun run typecheck
bun run test       # uji unit (Vitest)
bun run test:e2e   # build, lalu uji end-to-end di Chromium dengan mock API lokal (offline)
```

### Uji end-to-end

`bun run test:e2e` memuat ekstensi hasil build ke Chromium (`/usr/bin/chromium`, atau `CHROMIUM_PATH`). Mikrofon palsu memutar pertanyaan mahasiswa berbahasa Indonesia di awal rekaman, lalu sebuah halaman uji memutar klip kuliah sebagai audio tab, bergantian supaya kedua suara bisa ditranskripsi. Uji ini memastikan tab tersebut benar-benar bersuara (Playwright membisukan Chromium headless secara bawaan, dan tab yang bisu terekam sebagai hening). Uji ini berjalan dari Pengaturan, rekam, proses, halaman sesi, kedua ekspor, salin ringkasan, sampai Riwayat. Mock API lokal memeriksa bahwa ia menerima WAV 16 kHz mono bersuara sebagai `input_audio`. Tangkapan layar setiap layar tersimpan di `e2e-artifacts/mock/`.

Untuk menjalankannya sekali ke API sungguhan:

```bash
NYIMAK_E2E_BASE_URL=https://.../v1 NYIMAK_E2E_API_KEY=... \
NYIMAK_E2E_TRANSCRIPTION_MODEL=... NYIMAK_E2E_SUMMARY_MODEL=... bun run test:e2e
```

Hasilnya (termasuk `transcript.txt`) ada di `e2e-artifacts/real/`.

## Cara setup

Yang dibutuhkan:

- Chrome atau Edge versi 116 atau lebih baru.
- Bun 1.2+ dan Node.js 22+ untuk build.
- Akses ke API kompatibel OpenAI: Base URL (sampai versi API, misalnya `https://openrouter.ai/api/v1`), API key, dan minimal satu model yang menerima audio lewat `input_audio` (misalnya keluarga Gemini) untuk transkripsi.

Langkahnya:

1. Clone repo ini, lalu jalankan `bun install` dan `bun run build`.
2. Buka `chrome://extensions` (di Edge: `edge://extensions`), lalu aktifkan **Developer mode**.
3. Klik **Load unpacked** dan pilih folder `.output/chrome-mv3`.
4. Sematkan (pin) ikon Nyimak AI di toolbar supaya gampang dibuka.
5. Klik ikon Nyimak AI untuk membuka panel samping, lalu klik **Pengaturan** di bagian bawah panel.
6. Di **Koneksi API**, isi Base URL dan API key, lalu klik **Cek koneksi**. Kalau valid, muncul jumlah model yang tersedia dan daftar model terisi otomatis.
7. Di **Model**, pilih model transkripsi (harus menerima audio) dan model ringkasan (model teks apa saja). Pengaturan tersimpan otomatis.
8. Kalau mau merekam suara sendiri, klik **Beri izin** di panel samping dan izinkan mikrofon sekali.

Ekstensi meminta akses ke semua situs (`<all_urls>`) karena Base URL API bebas dipilih pengguna dan judul tab dipakai sebagai judul sesi. API key disimpan di browser ini saja dan hanya dikirim ke Base URL yang diatur.

## Walkthrough

1. **Buka kuliah atau rapat.** Buka tab Google Meet, Zoom web, YouTube, atau halaman lain yang bersuara, lalu klik ikon Nyimak AI. Panel samping terbuka dengan status **Siap merekam**.
2. **Atur sesi.** Judul sesi terisi dari judul tab dan bisa diganti. Pilih sumber suara: **Audio tab** (suara dosen atau peserta rapat), **Mikrofon** (suara sendiri saat bertanya), atau keduanya.
3. **Mulai rekam.** Klik **Mulai rekam**. Status berubah jadi **Merekam**, timer berjalan, dan gelombang suara di bawah logo bergerak. Audio tab tetap terdengar seperti biasa. Panel boleh ditutup; rekaman tetap jalan.
4. **Berhenti.** Klik **Berhenti**. Rekaman disimpan di perangkat ini, lalu panel menampilkan progres: rekaman disimpan, transkrip bertimestamp (per bagian), lalu ringkasan. Rekaman panjang dipotong per 2,5 menit; bagian yang gagal dicoba ulang otomatis.
5. **Baca hasilnya.** Setelah selesai, buka sesi dari **Rekaman terakhir** atau **Riwayat**. Kiri berisi transkrip bertimestamp yang bisa dicari; kanan berisi ringkasan: **Poin penting**, **Keputusan**, dan **Tugas**. Judul sesi bisa diganti lewat ikon pensil.
6. **Ekspor.** Klik **Ekspor** untuk mengunduh Markdown (`.md`) atau teks (`.txt`), atau menyalin ringkasan ke clipboard.
7. **Cari sesi lama.** Halaman **Riwayat** menampilkan semua sesi; kolom pencarian mencocokkan judul dan isi transkrip. Sesi bisa dihapus dari halaman sesi (ikon tempat sampah).

Catatan: membuka panel dari ikon toolbar dan dialog izin mikrofon dari Chrome diuji manual, karena Chromium headless di uji otomatis tidak punya toolbar.
