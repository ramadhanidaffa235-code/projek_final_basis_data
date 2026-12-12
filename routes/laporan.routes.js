const express = require("express");
const pool = require("../db");
const { sendSuccess, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// 1. GET /api/laporan/pendapatan-pupuk
router.get(
  "/pendapatan-pupuk",
  asyncHandler(async (req, res) => {
    const status = req.query.status;
    const whereClause = status ? "WHERE ps.status_pesanan = ?" : "";
    const params = status ? [status] : [];

    const sql = `
      SELECT
        pp.id_pupuk,
        pp.kode_pupuk,
        pp.nama_pupuk,
        COUNT(DISTINCT dp.id_pesanan) AS jumlah_pesanan,
        COALESCE(SUM(dp.jumlah), 0) AS total_karung_terjual,
        COALESCE(SUM(dp.jumlah * dp.harga_satuan_pesan), 0.00) AS total_pendapatan
      FROM pupuk pp
      LEFT JOIN detail_pesanan dp ON pp.id_pupuk = dp.id_pupuk
      LEFT JOIN pesanan ps ON dp.id_pesanan = ps.id_pesanan
      ${whereClause}
      GROUP BY pp.id_pupuk, pp.kode_pupuk, pp.nama_pupuk
      ORDER BY total_pendapatan DESC
    `;
    const [rows] = await pool.execute(sql, params);
    return sendSuccess(res, 200, "Agregasi pendapatan per jenis pupuk", rows);
  })
);

// 2. GET /api/laporan/belanja-warga
router.get(
  "/belanja-warga",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        u.id_pengguna,
        u.nama_pengguna,
        u.email,
        COUNT(DISTINCT ps.id_pesanan) AS total_pesanan,
        COALESCE(SUM(dp.jumlah), 0) AS total_item,
        COALESCE(SUM(dp.jumlah * dp.harga_satuan_pesan), 0.00) AS total_belanja
      FROM pengguna u
      INNER JOIN pesanan ps ON u.id_pengguna = ps.id_pengguna
      INNER JOIN detail_pesanan dp ON ps.id_pesanan = dp.id_pesanan
      GROUP BY u.id_pengguna, u.nama_pengguna, u.email
      ORDER BY total_belanja DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Agregasi total belanja pupuk per warga", rows);
  })
);

// 3. GET /api/laporan/rekap-status-pesanan
router.get(
  "/rekap-status-pesanan",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        ps.status_pesanan,
        COUNT(DISTINCT ps.id_pesanan) AS jumlah_pesanan,
        COALESCE(SUM(dp.jumlah), 0) AS total_karung,
        COALESCE(SUM(dp.jumlah * dp.harga_satuan_pesan), 0.00) AS total_nominal
      FROM pesanan ps
      LEFT JOIN detail_pesanan dp ON ps.id_pesanan = dp.id_pesanan
      GROUP BY ps.status_pesanan
      ORDER BY total_nominal DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Agregasi rekap status pesanan", rows);
  })
);

// 4. GET /api/laporan/penerima-bantuan-dusun
router.get(
  "/penerima-bantuan-dusun",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        d.id_dusun,
        d.nama_dusun,
        d.kepala_dusun,
        COUNT(pb.id_penerima_bantuan) AS total_penerima_bantuan,
        SUM(CASE WHEN pb.status_penyaluran = 'Disalurkan' THEN 1 ELSE 0 END) AS sudah_disalurkan,
        SUM(CASE WHEN pb.status_penyaluran = 'Terdaftar' THEN 1 ELSE 0 END) AS masih_terdaftar
      FROM dusun d
      LEFT JOIN penduduk p ON d.id_dusun = p.id_dusun
      LEFT JOIN penerima_bantuan pb ON p.id_penduduk = pb.id_penduduk
      GROUP BY d.id_dusun, d.nama_dusun, d.kepala_dusun
      ORDER BY total_penerima_bantuan DESC, d.id_dusun ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Agregasi penerima bantuan sosial per dusun", rows);
  })
);

// 5. GET /api/laporan/statistik-penduduk-dusun
router.get(
  "/statistik-penduduk-dusun",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        d.id_dusun,
        d.nama_dusun,
        COUNT(p.id_penduduk) AS total_penduduk,
        SUM(CASE WHEN p.jenis_kelamin = 'L' THEN 1 ELSE 0 END) AS laki_laki,
        SUM(CASE WHEN p.jenis_kelamin = 'P' THEN 1 ELSE 0 END) AS perempuan,
        SUM(CASE WHEN p.status_penduduk = 'Aktif' THEN 1 ELSE 0 END) AS aktif
      FROM dusun d
      LEFT JOIN penduduk p ON d.id_dusun = p.id_dusun
      GROUP BY d.id_dusun, d.nama_dusun
      ORDER BY total_penduduk DESC, d.id_dusun ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Statistik penduduk per dusun", rows);
  })
);

module.exports = router;
