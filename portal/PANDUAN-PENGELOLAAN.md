# Panduan pengelolaan Portal Seknas SPAB

Situs statis: salin seluruh folder ke server web (Pusdatin) atau GitHub Pages. Tidak memerlukan basis data.
Untuk mencoba di komputer, jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.

Semua isi ada di folder `data/`:

| Berkas | Isi |
|---|---|
| `config.json` | Tanggal pemutakhiran, kontak, dan saklar `mode_darurat.aktif` (true memunculkan bilah merah di semua halaman) |
| `kejadian.json` | Kejadian utama: angka, tahap, tren, dan rincian penanganan |
| `catatan-kejadian.json` | Catatan kejadian lain |
| `panduan.json` | Panduan per bahaya, nomor darurat, butir cek kesiapan, kalender, tanya jawab |
| `dokumen.json` | Pustaka. Dokumen baru: salin satu entri, beri `id` baru, isi `url`, dan `tersedia: true` |
| `berita.json` | Kabar |
| `statistik.json`, `peta-jalan.json` | Angka nasional dan evaluasi InaRISK |
| `wilayah.json` | Skor D.18, regulasi, dan jumlah kejadian per provinsi |
| `dasbor.json`, `layanan.json` | Tautan dasbor dan layanan |

Setelah mengubah data, perbarui `diperbarui` di `config.json`. PDF dan berita masih tertaut ke spab.kemendikdasmen.go.id.
