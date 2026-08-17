# Desain Teknis — Tembak Nada

## Ringkasan

Aplikasi web mobile-first untuk mendeteksi **nada dasar** nyanyian antifon romo secara real-time di browser. Semua pemrosesan audio terjadi di sisi klien — tidak ada server, audio tidak meninggalkan perangkat.

## Stack

- **React + Vite + TypeScript**
- **Tailwind CSS v4** — memakai `index.css` yang sudah ada (token shadcn + dark mode + font Oxanium/Inika/Kode Mono).
- **shadcn/ui** untuk komponen.
- **GitHub Pages** untuk hosting (HTTPS), dengan file `CNAME` untuk custom domain `tembaknada.damarpradiptojati.my.id`.

## Arsitektur

```
[HP: mic] → getUserMedia → AudioContext → AudioWorkletNode
                                     ↓ PCM buffer tiap 0,5s
                          YIN pitch detection
                                     ↓ frekuensi → nama nada
                          Akumulasi pitch-class histogram
                                     ↓
                          Key-finder (Krumhansl-Schmuckler
                          + bobot kadensa)
                                     ↓ tiap 0,5s
                          UI: tampilkan tebakan tonik
```

### Deteksi Nada (YIN)

- Setiap jendela 0,5 detik, buffer PCM diubah ke mono lalu dijalankan algoritma **YIN** (autocorrelation-based pitch detection).
- Deteksi mengharuskan sinyal cukup kuat (ambang amplitudo) dan memiliki periodisitas (threshold `tau` YIN) supaya diam/reverb tidak menghasilkan tebakan palsu.
- Frekuensi dominan dikonversi ke nama nada (C, C#, D, …).

### Estimasi Nada Dasar (Key-finding)

- Nada-nada terdeteksi dikumpulkan ke **pitch-class histogram** (kelas 12 nada) sepanjang jendela berjalan (0,5s → 10s).
- Tebakan tonik dihitung dengan **Krumhansl-Schmuckler**: korelasi histogram terhadap profil mayor & minor untuk tiap kandidat nada.
- **Bobot kadensa:** nada yang muncul belakangan (mendekati akhir jendela) diberi bobot lebih tinggi — karena antifon modal biasanya berakhir di tonik/final. Ini menyesuaikan algoritma dengan idiom musik Gregorian.
- Hasil akhir: satu nama nada dasar (misal `C`, `F#`). Mode mayor/minor **tidak** ditampilkan.

## Komponen UI

| Komponen | Peran |
|---|---|
| **Eyebrow header** (mono, kecil) | "TEMBAK NADA" + caption "tonal center · antifon", toggle dark di kanan |
| **NoteDial** (SVG kustom) | **Signature**: dial 12 nada (C–B) dengan jarum penembak + arc progress melingkar. Jarum satu garis solid dari luar teks nada hingga ring, tersembunyi saat idle, "membidik" saat listening (tebakan live kuningan), mengunci ke tonik final (oxblood) saat berhenti |
| **Knob bulat** (kustom) | Tombol Start/Stop ala drawknob organ — "Mulai" / "Berhenti" / "Mulai lagi" |
| **Status line** (serif) | "Tekan tombol saat romo mulai menyanyi", "Mendengarkan… Xs / 10s", "Nada dasar terkunci." |
| **Mono caption** | idle: "siap mendengarkan" · done: "samakan nada organ dengan hasil ini" · listening: kosong (durasi hanya lewat arc) |

### Identitas visual

Palet (token `index.css`, struktur shadcn tetap):
- **ivory** (`--background`) dan **walnut** (`--foreground`) — permukaan gading/kayu.
- **kuningan** (`--primary`) = "sedang membidik" (live estimate).
- **oxblood** (`--accent`, `--destructive`) = terkunci/nada dasar final.
- Mode gelap: walnut dalam + kuningan terang.

Font tetap Oxanium (readout), Inika (body), Kode Mono (data). Motion: jarum + arc transition halus, `prefers-reduced-motion` dihormati.

Layout: satu layar potret — header atas, status, dial hero di tengah, knob bawah.

## Alur Data

1. Tap **Start** → `getUserMedia({ audio: true })` → buat `AudioContext` → pasang `AudioWorkletNode`.
2. Worklet mengumpulkan PCM; tiap **0,5s** mengirim buffer ke thread utama via `postMessage`.
3. Thread utama: YIN → nada → akumulasi histogram.
4. Setiap 0,5s, key-finder menghitung ulang tonik dari histogram terkini.
5. UI diperbarui: tebakan + progress + status.
6. Berhenti otomatis di **10s**, atau kapan pun organis tap Stop.

## Penanganan Error

- **Izin mic ditolak** → pesan jelas + tombol "Coba lagi".
- **Browser tidak mendukung** mic/AudioContext → pesan.
- **AudioContext suspended (iOS)** → resume dari gesture tombol Start (aman).
- **Sinyal lemah / tidak terdeteksi** → status menunggu, tidak menampilkan tebakan palsu.

## Pengujian

1. **Unit test** YIN & key-finder memakai **audio sintetis** (frekuensi gelombang yang diketahui): verifikasi nada benar untuk C, D, F#, dll. dan tonik benar untuk pola melodi buatan.
2. **Uji manual di HP:** suara asli, cek pembaruan 0,5s, stop 10s, izin mic ditolak, mode dark.
3. **UI critique (skill `impeccable critique`)**: setelah UI selesai dibangun, jalankan review desain UX sebelum dirilis:
   - **Dua penilaian independen** (sub-agent terpisah, tab browser terpisah): *LLM Design Review* (AI-slop detection, hierarki visual, kognitif load, Nielsen's heuristics 0-4) dan *Automated Detection* (`npx impeccable detect` + overlay visual di browser `[Human]` tab).
   - Target: halaman utama (file komponen utama / URL dev server).
   - Keluaran: laporan *Design Health Score* (tabel 10 heuristik, total /40), *Anti-Patterns Verdict*, *Priority Issues* dengan severity P0-P3 beserta perbaikan konkret, *Persona Red Flags*, dan *Minor Observations*.
   - Simpan snapshot ke `.impeccable/critique/` agar `impeccable polish` bisa mengangkat isu prioritasnya.
   - Loop: perbaiki isu prioritas → ulangi critique → lihat skor naik.

## Deployment

- Repo: `https://github.com/yakobusdamar/tembak_nada` → GitHub Pages (branch `gh-pages` atau Actions).
- `vite.config.ts`: `base` dua fase —
  - Selama masih subpath GitHub Pages (`yakobusdamar.github.io/tembak_nada/`): `base: "/tembak_nada/"`.
  - Saat custom domain aktif (`tembaknada.damarpradiptojati.my.id`, domain root): `base: "/"`.
- File **`public/CNAME`** berisi `tembaknada.damarpradiptojati.my.id` (siap dipakai saat DNS aktif).
