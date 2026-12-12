-- ============================================================================
-- Basis Data: smart_village (Desa Pintar)
-- Normalisasi: Memenuhi 1NF, 2NF, 3NF, BCNF, 4NF, dan 5NF
-- Engine: InnoDB | Charset: utf8mb4_unicode_ci
-- ============================================================================

DROP DATABASE IF EXISTS smart_village;
CREATE DATABASE smart_village
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE smart_village;

-- 1. Tabel Master Dusun
CREATE TABLE dusun (
  id_dusun INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_dusun VARCHAR(60) NOT NULL UNIQUE,
  kepala_dusun VARCHAR(100) NULL,
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabel Penduduk (terhubung M:1 ke dusun)
CREATE TABLE penduduk (
  id_penduduk INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_dusun INT UNSIGNED NOT NULL,
  nik CHAR(16) NOT NULL UNIQUE,
  nama_lengkap VARCHAR(100) NOT NULL,
  alamat_detail VARCHAR(200) NOT NULL,
  rt CHAR(3) NOT NULL,
  rw CHAR(3) NOT NULL,
  jenis_kelamin ENUM('L','P') NOT NULL DEFAULT 'L',
  status_penduduk ENUM('Aktif','Pindah','Meninggal') NOT NULL DEFAULT 'Aktif',
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_penduduk_dusun FOREIGN KEY (id_dusun)
    REFERENCES dusun(id_dusun) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_penduduk_dusun (id_dusun),
  INDEX idx_penduduk_status (status_penduduk)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel Pengguna (terhubung 1:0..1 ke penduduk)
CREATE TABLE pengguna (
  id_pengguna INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_penduduk INT UNSIGNED NULL UNIQUE,
  nama_pengguna VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  kata_sandi VARCHAR(255) NOT NULL,
  peran ENUM('admin','warga') NOT NULL DEFAULT 'warga',
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pengguna_penduduk FOREIGN KEY (id_penduduk)
    REFERENCES penduduk(id_penduduk) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabel Master Pupuk
CREATE TABLE pupuk (
  id_pupuk INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode_pupuk VARCHAR(20) NOT NULL UNIQUE,
  nama_pupuk VARCHAR(100) NOT NULL,
  harga_satuan DECIMAL(12,2) NOT NULL,
  stok INT UNSIGNED NOT NULL DEFAULT 0,
  satuan VARCHAR(20) NOT NULL DEFAULT 'Karung',
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_pupuk_harga CHECK (harga_satuan >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabel Pesanan (Header Transaksi Pupuk)
CREATE TABLE pesanan (
  id_pesanan INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_pengguna INT UNSIGNED NOT NULL,
  diproses_oleh INT UNSIGNED NULL,
  nomor_pesanan VARCHAR(30) NOT NULL UNIQUE,
  status_pesanan ENUM('Menunggu','Disetujui','Ditolak','Selesai') NOT NULL DEFAULT 'Menunggu',
  catatan TEXT NULL,
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pesanan_pengguna FOREIGN KEY (id_pengguna)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_pesanan_admin FOREIGN KEY (diproses_oleh)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_pesanan_status (status_pesanan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabel Detail Pesanan (Relasi M:N pesanan <-> pupuk + harga historis)
CREATE TABLE detail_pesanan (
  id_detail_pesanan INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_pesanan INT UNSIGNED NOT NULL,
  id_pupuk INT UNSIGNED NOT NULL,
  jumlah INT UNSIGNED NOT NULL,
  harga_satuan_pesan DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_detail_pesanan_pesanan FOREIGN KEY (id_pesanan)
    REFERENCES pesanan(id_pesanan) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_detail_pesanan_pupuk FOREIGN KEY (id_pupuk)
    REFERENCES pupuk(id_pupuk) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT uq_detail_pesanan UNIQUE (id_pesanan, id_pupuk),
  CONSTRAINT chk_detail_jumlah CHECK (jumlah > 0),
  CONSTRAINT chk_detail_harga CHECK (harga_satuan_pesan >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Tabel Master Jenis Surat
CREATE TABLE jenis_surat (
  id_jenis_surat INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode_surat VARCHAR(20) NOT NULL UNIQUE,
  nama_jenis_surat VARCHAR(100) NOT NULL UNIQUE,
  deskripsi TEXT NULL,
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Tabel Pengajuan Surat
CREATE TABLE pengajuan_surat (
  id_pengajuan_surat INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_pengguna INT UNSIGNED NOT NULL,
  id_jenis_surat INT UNSIGNED NOT NULL,
  diproses_oleh INT UNSIGNED NULL,
  nomor_surat VARCHAR(50) NULL UNIQUE,
  keperluan TEXT NOT NULL,
  status_surat ENUM('Menunggu','Diproses','Selesai','Ditolak') NOT NULL DEFAULT 'Menunggu',
  catatan_admin TEXT NULL,
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_surat_pengguna FOREIGN KEY (id_pengguna)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_surat_jenis FOREIGN KEY (id_jenis_surat)
    REFERENCES jenis_surat(id_jenis_surat) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_surat_admin FOREIGN KEY (diproses_oleh)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_surat_status (status_surat)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Tabel Pengaduan Warga
CREATE TABLE pengaduan (
  id_pengaduan INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_pengguna INT UNSIGNED NOT NULL,
  ditangani_oleh INT UNSIGNED NULL,
  judul VARCHAR(150) NOT NULL,
  isi TEXT NOT NULL,
  tanggapan TEXT NULL,
  status_pengaduan ENUM('Menunggu','Diproses','Selesai','Ditolak') NOT NULL DEFAULT 'Menunggu',
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pengaduan_pengguna FOREIGN KEY (id_pengguna)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_pengaduan_admin FOREIGN KEY (ditangani_oleh)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_pengaduan_status (status_pengaduan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Tabel Berita Desa
CREATE TABLE berita (
  id_berita INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_penulis INT UNSIGNED NOT NULL,
  judul VARCHAR(180) NOT NULL,
  isi TEXT NOT NULL,
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_berita_penulis FOREIGN KEY (id_penulis)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Tabel Program Bantuan Sosial
CREATE TABLE bantuan_sosial (
  id_bantuan INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dibuat_oleh INT UNSIGNED NOT NULL,
  judul VARCHAR(150) NOT NULL,
  keterangan TEXT NOT NULL,
  tgl_penyaluran DATE NULL,
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tgl_ubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_bantuan_pembuat FOREIGN KEY (dibuat_oleh)
    REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_bantuan_tanggal (tgl_penyaluran)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Tabel Penerima Bantuan (Relasi M:N bantuan_sosial <-> penduduk)
CREATE TABLE penerima_bantuan (
  id_penerima_bantuan INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_bantuan INT UNSIGNED NOT NULL,
  id_penduduk INT UNSIGNED NOT NULL,
  status_penyaluran ENUM('Terdaftar','Disalurkan','Dibatalkan') NOT NULL DEFAULT 'Terdaftar',
  tgl_terima DATE NULL,
  catatan VARCHAR(255) NULL,
  tgl_buat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_penerima_bantuan FOREIGN KEY (id_bantuan)
    REFERENCES bantuan_sosial(id_bantuan) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_penerima_penduduk FOREIGN KEY (id_penduduk)
    REFERENCES penduduk(id_penduduk) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT uq_penerima_bantuan UNIQUE (id_bantuan, id_penduduk)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- DATA AWAL (SEED DATA)
-- ============================================================================

INSERT INTO dusun (nama_dusun, kepala_dusun) VALUES
('Krajan', 'Bapak Sutrisno'),
('Sawahan', 'Bapak Hartono'),
('Mulyorejo', 'Bapak Slamet'),
('Sidomukti', 'Bapak Hendra');

INSERT INTO penduduk (id_dusun, nik, nama_lengkap, alamat_detail, rt, rw, jenis_kelamin, status_penduduk) VALUES
(1, '3515000000000001', 'Warga 01', 'Jl. Melati No. 01', '001', '001', 'L', 'Aktif'),
(1, '3515000000000002', 'Warga 02', 'Jl. Melati No. 02', '002', '001', 'P', 'Aktif'),
(2, '3515000000000003', 'Warga 03', 'Jl. Sawah Indah No. 05', '001', '002', 'L', 'Aktif'),
(2, '3515000000000004', 'Warga 04', 'Jl. Sawah Indah No. 11', '003', '002', 'P', 'Aktif'),
(3, '3515000000000005', 'Warga 05', 'Jl. Kenanga No. 04', '001', '003', 'L', 'Aktif'),
(3, '3515000000000006', 'Warga 06', 'Jl. Kenanga No. 09', '002', '003', 'P', 'Aktif'),
(4, '3515000000000007', 'Warga 07', 'Jl. Mawar No. 03', '001', '004', 'L', 'Aktif'),
(4, '3515000000000008', 'Warga 08', 'Jl. Mawar No. 07', '002', '004', 'P', 'Pindah'),
(1, '3515000000000009', 'Warga 09', 'Jl. Anggrek No. 12', '003', '001', 'L', 'Meninggal'),
(2, '3515000000000010', 'Warga 10', 'Jl. Padi No. 08', '002', '002', 'P', 'Aktif');

-- Akun demo (kata sandi keduanya: admin123) -> segera ganti setelah dipakai
INSERT INTO pengguna (id_penduduk, nama_pengguna, email, kata_sandi, peran) VALUES
(NULL, 'Admin Desa', 'admin@smartvillage.id', '$2y$10$6dBZgyQrR/iQmg8ON5Xr6.MYqC3vPQug2CWAv8TeKSuGVAobqAmcS', 'admin'),
(1, 'Warga Contoh', 'warga@smartvillage.id', '$2y$10$6dBZgyQrR/iQmg8ON5Xr6.MYqC3vPQug2CWAv8TeKSuGVAobqAmcS', 'warga');

INSERT INTO pupuk (kode_pupuk, nama_pupuk, harga_satuan, stok, satuan) VALUES
('PPK-001', 'Pupuk NPK', 120000.00, 30, 'Karung'),
('PPK-002', 'Pupuk Urea', 95000.00, 25, 'Karung'),
('PPK-003', 'Pupuk ZA', 85000.00, 20, 'Karung'),
('PPK-004', 'Pupuk Organik Kompos', 45000.00, 50, 'Karung');

INSERT INTO jenis_surat (kode_surat, nama_jenis_surat, deskripsi) VALUES
('SKD', 'Surat Keterangan Domisili', 'Surat keterangan tempat tinggal resmi warga di desa.'),
('SPN', 'Surat Pengantar', 'Surat pengantar administrasi kependudukan ke kecamatan/dukcapil.'),
('SKU', 'Surat Keterangan Usaha', 'Surat keterangan legalitas usaha mikro/kecil milik warga.'),
('SKTM', 'Surat Keterangan Tidak Mampu', 'Surat keterangan kondisi ekonomi untuk keperluan beasiswa atau bantuan.');

INSERT INTO pesanan (id_pengguna, diproses_oleh, nomor_pesanan, status_pesanan, catatan) VALUES
(2, 1, 'ORD-202612-0001', 'Disetujui', 'Pengambilan di koperasi desa hari Senin.'),
(2, NULL, 'ORD-202612-0002', 'Menunggu', 'Mohon disiapkan untuk musim tanam.');

INSERT INTO detail_pesanan (id_pesanan, id_pupuk, jumlah, harga_satuan_pesan) VALUES
(1, 1, 3, 120000.00),
(1, 4, 2, 45000.00),
(2, 2, 2, 95000.00);

INSERT INTO pengajuan_surat (id_pengguna, id_jenis_surat, diproses_oleh, nomor_surat, keperluan, status_surat, catatan_admin) VALUES
(2, 1, 1, '470/001/SKD/XII/2026', 'Persyaratan melamar pekerjaan', 'Selesai', 'Surat sudah ditandatangani Kepala Desa.'),
(2, 2, 1, NULL, 'Pengurusan KTP baru', 'Diproses', 'Sedang verifikasi berkas KK.');

INSERT INTO pengaduan (id_pengguna, ditangani_oleh, judul, isi, tanggapan, status_pengaduan) VALUES
(2, 1, 'Lampu jalan mati', 'Lampu jalan di Dusun Krajan RT 02 mati sejak seminggu lalu.', 'Tim teknisi desa dijadwalkan perbaikan besok pagi.', 'Diproses');

INSERT INTO berita (id_penulis, judul, isi) VALUES
(1, 'Selamat Datang di Desa Pintar', 'Website informasi dan pelayanan administrasi Desa Sukamaju kini hadir untuk memudahkan warga mengurus surat, memesan pupuk, dan menyampaikan aspirasi secara online.'),
(1, 'Gotong Royong Bersih Desa', 'Warga dari empat dusun melaksanakan kerja bakti membersihkan saluran irigasi dan jalan lingkungan menjelang musim tanam.'),
(1, 'Panen Raya Padi Musim Ini', 'Hasil panen padi petani Desa Sukamaju meningkat. Pemerintah desa mengajak petani memanfaatkan layanan pemesanan pupuk online untuk musim tanam berikutnya.'),
(1, 'Pelayanan Surat Kini Online', 'Warga dapat mengajukan surat keterangan domisili, usaha, pengantar, dan SKTM melalui dashboard warga tanpa antre di kantor desa.');

INSERT INTO bantuan_sosial (dibuat_oleh, judul, keterangan, tgl_penyaluran) VALUES
(1, 'Bantuan Langsung Tunai (BLT) Dana Desa', 'Diperuntukkan bagi keluarga kurang mampu. Syarat: KTP, KK, dan surat keterangan dari RT/RW. Pendaftaran di kantor desa.', '2026-12-15'),
(1, 'Bantuan Sembako untuk Lansia', 'Penyaluran paket sembako bagi warga lansia terdaftar. Pengambilan di balai desa.', '2026-12-20'),
(1, 'Informasi Bantuan Sosial', 'Informasi jadwal dan persyaratan bantuan sosial lainnya dapat ditanyakan ke kantor desa.', NULL);

INSERT INTO penerima_bantuan (id_bantuan, id_penduduk, status_penyaluran, tgl_terima, catatan) VALUES
(1, 2, 'Terdaftar', NULL, 'Berkas KTP dan KK lengkap.'),
(1, 4, 'Disalurkan', '2026-12-15', 'Diterima langsung oleh bersangkutan.'),
(2, 6, 'Terdaftar', NULL, 'Jadwal pengambilan sesi pagi.'),
(2, 10, 'Terdaftar', NULL, 'Jadwal pengambilan sesi siang.');
