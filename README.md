# Nyimak AI

Ekstensi Chrome/Edge (Manifest V3) untuk menyimak kuliah atau rapat daring. Nyimak AI merekam audio tab dan mikrofon, lalu Gemini mentranskripsi rekaman (dengan timestamp) dan merangkumnya. Gemini dipanggil langsung dari ekstensi dengan API key milik pengguna sendiri, tanpa server perantara. Riwayat sesi tersimpan lokal di browser dan bisa diekspor ke Markdown atau TXT.

Proyek mata kuliah IF702 PPPTIK.

> **Status: kerangka (skeleton).** Ekstensi sudah bisa dibangun dan dimuat; panel samping, dasbor (riwayat, sesi, pengaturan) dan ekspor sudah jalan. Perekaman dan pemanggilan Gemini masih stub: cari `TODO(recording)` dan `TODO(gemini)` di kode.

## Stack

- [WXT](https://wxt.dev) + React + TypeScript
- Tailwind CSS v4 + daisyUI 5
- swr + swr-global-state (pengaturan disimpan di `chrome.storage.local`)
- TanStack Router (dasbor, hash history)
- idb (IndexedDB untuk sesi dan audio)
- Bun

## Struktur

```
src/
  entrypoints/  background, offscreen, sidepanel, dashboard: hanya memasang, tanpa logika
  modules/      Recorder, History, Session, Settings: satu modul tidak mengimpor modul lain
  packages/     components, hooks, libs (I18n, Gemini, Recorder, Messaging, Storage, ...), utils
  configs/      gemini, recorder, envs
  designs/      globals.css, cn
```

- Status perekaman dimiliki background service worker dan dibaca halaman lewat Messaging, tidak lewat global store.
- Semua teks antarmuka berbahasa Indonesia lewat file `*.locales.ts`.
- API key disimpan di `chrome.storage.local` perangkat ini.

## Pengembangan

Butuh Bun 1.2 atau lebih baru dan Node.js 22 atau lebih baru.

```bash
bun install
bun run dev        # membuka Chrome dengan ekstensi terpasang, muat ulang otomatis
bun run build      # hasil build di .output/chrome-mv3
bun run zip        # arsip .zip dari hasil build
bun run lint
bun run typecheck
```

## Memuat di Chrome atau Edge

1. Jalankan `bun run build`.
2. Buka `chrome://extensions` (di Edge: `edge://extensions`), lalu aktifkan **Developer mode**.
3. Klik **Load unpacked** dan pilih folder `.output/chrome-mv3`.
4. Klik ikon Nyimak AI di toolbar untuk membuka panel samping. Riwayat dan pengaturan ada di dasbor, lewat tautan di bawah panel.

Butuh Chrome atau Edge versi 116 atau lebih baru.
