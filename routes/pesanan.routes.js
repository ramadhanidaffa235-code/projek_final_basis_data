const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/pesanan
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query("SELECT * FROM pesanan ORDER BY id_pesanan DESC");
    return sendSuccess(res, 200, "Daftar seluruh pesanan berhasil diambil", rows);
  })
);

// GET /api/pesanan/monitoring-waktu (Fungsi Waktu)
router.get(
  "/monitoring-waktu",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        id_pesanan,
        nomor_pesanan,
        status_pesanan,
        tgl_buat,
        NOW() AS waktu_sekarang,
        CURDATE() AS tanggal_hari_ini,
        CURTIME() AS jam_sekarang,
        HOUR(tgl_buat) AS jam_pesan,
        MINUTE(tgl_buat) AS menit_pesan,
        TIMESTAMPDIFF(HOUR, tgl_buat, NOW()) AS umur_pesanan_jam
      FROM pesanan
      ORDER BY id_pesanan DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Monitoring waktu pemesanan (Fungsi Waktu)", rows);
  })
);

// GET /api/pesanan/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM pesanan WHERE id_pesanan = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return sendError(res, 404, "Pesanan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail pesanan ditemukan", rows[0]);
  })
);

// POST /api/pesanan
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      id_pengguna,
      diproses_oleh = null,
      nomor_pesanan,
      status_pesanan = "Menunggu",
      catatan = null,
    } = req.body;

    if (!id_pengguna || !nomor_pesanan) {
      return sendError(res, 400, "Field id_pengguna dan nomor_pesanan wajib diisi");
    }

    const [result] = await pool.execute(
      `INSERT INTO pesanan (id_pengguna, diproses_oleh, nomor_pesanan, status_pesanan, catatan)
       VALUES (?, ?, ?, ?, ?)`,
      [id_pengguna, diproses_oleh || null, nomor_pesanan, status_pesanan, catatan]
    );

    return sendSuccess(res, 201, "Pesanan berhasil dibuat", {
      id_pesanan: result.insertId,
      id_pengguna,
      diproses_oleh: diproses_oleh || null,
      nomor_pesanan,
      status_pesanan,
      catatan,
    });
  })
);

// PUT /api/pesanan/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      id_pengguna,
      diproses_oleh = null,
      nomor_pesanan,
      status_pesanan = "Menunggu",
      catatan = null,
    } = req.body;

    if (!id_pengguna || !nomor_pesanan) {
      return sendError(res, 400, "Field id_pengguna dan nomor_pesanan wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE pesanan
       SET id_pengguna = ?, diproses_oleh = ?, nomor_pesanan = ?, status_pesanan = ?, catatan = ?
       WHERE id_pesanan = ?`,
      [id_pengguna, diproses_oleh || null, nomor_pesanan, status_pesanan, catatan, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pesanan tidak ditemukan");
    }

    return sendSuccess(res, 200, "Pesanan berhasil diperbarui", {
      id_pesanan: Number(req.params.id),
      id_pengguna,
      diproses_oleh: diproses_oleh || null,
      nomor_pesanan,
      status_pesanan,
      catatan,
    });
  })
);

// DELETE /api/pesanan/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM pesanan WHERE id_pesanan = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pesanan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Pesanan berhasil dihapus");
  })
);

module.exports = router;
