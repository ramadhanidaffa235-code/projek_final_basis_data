# Smart Village REST API (`smart_village`)

Backend REST API menggunakan **Express 5** dan **MySQL2 (`mysql2/promise`)** untuk basis data `smart_village` (12 tabel, normalisasi 1NF–5NF).

## Persiapan Database
1. Nyalakan server MySQL lokal (`localhost:3306`, user `root`, password kosong).
2. Impor file [smart_village.sql](file:///C:/Projek_Final_Basis_Data/smart_village.sql) melalui phpMyAdmin, HeidiSQL, atau CLI MySQL.

## Menjalankan Server
```bash
npm start
```
Server berjalan di `http://localhost:4000`.

## Daftar Endpoint Utama
| Resource | Base Path | Query Tambahan |
| :--- | :--- | :--- |
| Dusun | `/api/dusun` | `/matriks-pupuk` (`CROSS JOIN`) |
| Penduduk | `/api/penduduk` | `/lengkap` (`INNER JOIN`), `/dengan-akun` (`LEFT OUTER JOIN`), `/identitas` (Character), `/filter-dusun` (`IN`), `/penerima-aktif` (`INTERSECT`), `/belum-terima-bantuan` (`EXCEPT`) |
| Pengguna | `/api/pengguna` | `/riwayat-pesanan` (`LEFT OUTER JOIN`) |
| Pupuk | `/api/pupuk` | `/di-atas-rata-rata` (`SUBQUERY`), `/rentang-harga` (`BETWEEN`), `/terurut` (`ORDER BY`), `/kalkulasi` (Numeric), `/konversi` (Conversion) |
| Pesanan | `/api/pesanan` | `/monitoring-waktu` (Fungsi Waktu) |
| Detail Pesanan | `/api/detail-pesanan` | `/subtotal` (Ekspresi Query & `CASE WHEN`) |
| Jenis Surat | `/api/jenis-surat` | `/ringkasan-pengajuan` (`RIGHT OUTER JOIN`) |
| Pengajuan Surat | `/api/pengajuan-surat` | `/detail` |
| Pengaduan | `/api/pengaduan` | `/detail` |
| Berita | `/api/berita` | `/pengumuman-gabungan` (`UNION`) |
| Bantuan Sosial | `/api/bantuan-sosial` | `/jadwal` (Date Functions) |
| Penerima Bantuan | `/api/penerima-bantuan` | `/detail` |
| Laporan / Agregasi | `/api/laporan` | `/pendapatan-pupuk`, `/belanja-warga`, `/rekap-status-pesanan`, `/penerima-bantuan-dusun`, `/statistik-penduduk-dusun` |
