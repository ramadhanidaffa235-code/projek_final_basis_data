const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/pupuk
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query("SELECT * FROM pupuk ORDER BY id_pupuk ASC");
    return sendSuccess(res, 200, "Daftar seluruh pupuk berhasil diambil", rows);
  })
);

// GET /api/pupuk/di-atas-rata-rata (SUBQUERY)
router.get(
  "/di-atas-rata-rata",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT id_pupuk, kode_pupuk, nama_pupuk, harga_satuan, stok
      FROM pupuk
      WHERE harga_satuan > (SELECT AVG(harga_satuan) FROM pupuk)
      ORDER BY harga_satuan DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Pupuk dengan harga di atas rata-rata (SUBQUERY)", rows);
  })
);

// GET /api/pupuk/rentang-harga?min=50000&max=100000 (BETWEEN)
router.get(
  "/rentang-harga",
  asyncHandler(async (req, res) => {
    const min = req.query.min !== undefined ? Number(req.query.min) : 50000;
    const max = req.query.max !== undefined ? Number(req.query.max) : 100000;
    if (Number.isNaN(min) || Number.isNaN(max)) {
      return sendError(res, 400, "Parameter min dan max harus berupa angka");
    }
    const sql = `
      SELECT id_pupuk, kode_pupuk, nama_pupuk, harga_satuan, stok
      FROM pupuk
      WHERE harga_satuan BETWEEN ? AND ?
      ORDER BY harga_satuan ASC
    `;
    const [rows] = await pool.execute(sql, [min, max]);
    return sendSuccess(res, 200, "Filter pupuk berdasarkan rentang harga (BETWEEN)", rows);
  })
);

// GET /api/pupuk/terurut (ORDER BY)
router.get(
  "/terurut",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT kode_pupuk, nama_pupuk, harga_satuan, stok, satuan
      FROM pupuk
      ORDER BY harga_satuan DESC, stok DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Daftar pupuk terurut (ORDER BY)", rows);
  })
);

// GET /api/pupuk/kalkulasi (Numeric Functions)
router.get(
  "/kalkulasi",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        nama_pupuk,
        harga_satuan,
        stok,
        ROUND(harga_satuan * 1.11, 0) AS harga_ppn_bulat,
        CEIL(harga_satuan / 1000) AS harga_ribuan_atas,
        FLOOR(stok / 10) AS paket_10_karung,
        MOD(stok, 10) AS sisa_karung,
        ABS(CAST(stok AS SIGNED) - 30) AS selisih_target_30
      FROM pupuk
      ORDER BY id_pupuk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Kalkulasi numerik stok dan harga pupuk (Numeric Functions)", rows);
  })
);

// GET /api/pupuk/konversi (Conversion Functions)
router.get(
  "/konversi",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        nama_pupuk,
        CAST(harga_satuan AS UNSIGNED) AS harga_bulat,
        CONVERT(stok, CHAR) AS stok_teks,
        CAST(tgl_buat AS DATE) AS tanggal_input
      FROM pupuk
      ORDER BY id_pupuk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Konversi tipe data pupuk (CAST & CONVERT)", rows);
  })
);

// GET /api/pupuk/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM pupuk WHERE id_pupuk = ?", [req.params.id]);
    if (rows.length === 0) {
      return sendError(res, 404, "Pupuk tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail pupuk ditemukan", rows[0]);
  })
);

// POST /api/pupuk
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      kode_pupuk,
      nama_pupuk,
      harga_satuan,
      stok = 0,
      satuan = "Karung",
    } = req.body;

    if (!kode_pupuk || !nama_pupuk || harga_satuan === undefined) {
      return sendError(res, 400, "Field kode_pupuk, nama_pupuk, dan harga_satuan wajib diisi");
    }

    const [result] = await pool.execute(
      "INSERT INTO pupuk (kode_pupuk, nama_pupuk, harga_satuan, stok, satuan) VALUES (?, ?, ?, ?, ?)",
      [kode_pupuk, nama_pupuk, harga_satuan, stok, satuan]
    );

    return sendSuccess(res, 201, "Pupuk berhasil ditambahkan", {
      id_pupuk: result.insertId,
      kode_pupuk,
      nama_pupuk,
      harga_satuan,
      stok,
      satuan,
    });
  })
);

// PUT /api/pupuk/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      kode_pupuk,
      nama_pupuk,
      harga_satuan,
      stok = 0,
      satuan = "Karung",
    } = req.body;

    if (!kode_pupuk || !nama_pupuk || harga_satuan === undefined) {
      return sendError(res, 400, "Field kode_pupuk, nama_pupuk, dan harga_satuan wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE pupuk
       SET kode_pupuk = ?, nama_pupuk = ?, harga_satuan = ?, stok = ?, satuan = ?
       WHERE id_pupuk = ?`,
      [kode_pupuk, nama_pupuk, harga_satuan, stok, satuan, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pupuk tidak ditemukan");
    }

    return sendSuccess(res, 200, "Pupuk berhasil diperbarui", {
      id_pupuk: Number(req.params.id),
      kode_pupuk,
      nama_pupuk,
      harga_satuan,
      stok,
      satuan,
    });
  })
);

// DELETE /api/pupuk/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM pupuk WHERE id_pupuk = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pupuk tidak ditemukan");
    }
    return sendSuccess(res, 200, "Pupuk berhasil dihapus");
  })
);

module.exports = router;
