# Nyimak AI

Ekstensi Chrome/Edge (Manifest V3) untuk menyimak kuliah atau rapat daring. Nyimak AI merekam audio tab dan mikrofon, menyimpan rekamannya di browser, lalu membuat transkrip bertimestamp dan ringkasan (Poin penting, Keputusan, Tugas) lewat API kompatibel OpenAI yang diatur pengguna sendiri: OpenAI, OpenRouter, atau gateway seperti Nougate. Tidak ada server perantara. Riwayat sesi tersimpan lokal dan bisa diekspor ke Markdown atau TXT.

Proyek mata kuliah IF702 PPPTIK.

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

## Memuat di Chrome atau Edge

1. Jalankan `bun run build`.
2. Buka `chrome://extensions` (di Edge: `edge://extensions`), lalu aktifkan **Developer mode**.
3. Klik **Load unpacked** dan pilih folder `.output/chrome-mv3`.
4. Buka dasbor (tautan **Pengaturan** di bawah panel samping), isi Base URL, API key, lalu **Cek koneksi** dan pilih model transkripsi dan ringkasan.
5. Kalau mau merekam mikrofon, beri izin sekali lewat tombol **Beri izin** di panel samping.
6. Di tab kuliah atau rapat, klik ikon Nyimak AI di toolbar untuk membuka panel samping, lalu **Mulai rekam**.

Butuh Chrome atau Edge versi 116 atau lebih baru. Ekstensi meminta akses ke semua situs (`<all_urls>`) karena Base URL API bebas dipilih pengguna dan judul tab dipakai sebagai judul sesi.
