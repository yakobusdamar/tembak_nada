# Tembak Nada

Website untuk membantu organis gereja menemukan **nada dasar** nyanyian antifon yang dinyanyikan romo secara langsung.

## Masalah

Saat liturgi, romo kadang langsung menyanyikan antifon tanpa iringan organ. Padahal lagu punya nada dasar yang "seharusnya" (misal D), tapi karena suara romo lebih rendah/tinggi, ia mentranspos dan menyanyi di nada dasar lain (misal C). Organis yang ingin mengiringi tidak tahu nada dasar aktual yang sedang dinyanyikan, sehingga bingung menembak nada.

## Target Pengguna

- Organis di gereja (terutama saat misa, solo nyanyian romo).
- Dibuka dari HP (Android/iOS), mobile-first.

## Tujuan

Menyediakan alat yang cepat (sekitar 10 detik) dan praktis untuk mengetahui nada dasar yang sedang dinyanyikan romo, sehingga organis bisa langsung mengiringi di tuts yang benar.

## Kebutuhan (MVP)

1. Tangkap suara dari mikrofon HP (manual start saat romo mulai menyanyi).
2. Deteksi nada dasar secara gradual:
   - Tebakan diperbarui tiap **0,5 detik**.
   - Jendela analisis bertambah: 0,5s → 1s → 1,5s → … → **10s** (berhenti otomatis).
3. Tampilkan **nama nada dasar saja** (misal `C`, `D`, `F#`).
4. Tampilan mobile-first, tombol besar, huruf raksasa yang mudah dibaca dari kejauhan.
5. Indikator seberapa lama sudah menganalisis (0,5s → 10s).

## Non-Goals (MVP)

- Tidak menampilkan nada per nada / notasi.
- Tidak mendeteksi mode (mayor/minor/modal) — hanya nama nada dasar.
- Tidak ada akun, server, atau penyimpanan audio. Semua diproses di browser.
- Tidak perlu menangani suasana ramai/koor — asumsi sinyal solo.

## Batasan Teknis

- 100% client-side (Web Audio API + pitch detection + key-finding di browser).
- `getUserMedia` membutuhkan **HTTPS** → dihosting lewat GitHub Pages.
- Akurasi pada 10 detik suara solo dari jarak cukup diharapkan untuk *tebakan tonik* yang andal, bukan deteksi sempurna.

## Deployment

- **GitHub Pages** dari repo `https://github.com/yakobusdamar/tembak_nada`.
- **Custom domain (CNAME):** `tembaknada.damarpradiptojati.my.id`
  - CNAME DNS belum aktif — aplikasi cukup siap (file CNAME), aktivasi DNS menyusul.
