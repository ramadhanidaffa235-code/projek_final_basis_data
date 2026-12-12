const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/pengguna
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      "SELECT id_pengguna, id_penduduk, nama_pengguna, email, peran, tgl_buat, tgl_ubah FROM pengguna ORDER BY id_pengguna ASC"
    );
    return sendSuccess(res, 200, "Daftar seluruh pengguna berhasil diambil", rows);
  })
);

// GET /api/pengguna/riwayat-pesanan (LEFT OUTER JOIN)
router.get(
  "/riwayat-pesanan",
  asyncHandler(async (req, res) => {
    const peran = req.query.peran || "warga";
    const sql = `
      SELECT
        u.id_pengguna,
        u.nama_pengguna,
        u.email,
        u.peran,
        ps.nomor_pesanan,
        ps.status_pesanan,
        ps.tgl_buat AS tgl_pesanan
      FROM pengguna u
      LEFT OUTER JOIN pesanan ps ON u.id_pengguna = ps.id_pengguna
      WHERE u.peran = ?
      ORDER BY u.id_pengguna ASC, ps.id_pesanan DESC
    `;
    const [rows] = await pool.execute(sql, [peran]);
    return sendSuccess(res, 200, "Riwayat pesanan pengguna (LEFT OUTER JOIN)", rows);
  })
);

// GET /api/pengguna/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute(
      "SELECT id_pengguna, id_penduduk, nama_pengguna, email, peran, tgl_buat, tgl_ubah FROM pengguna WHERE id_pengguna = ?",
      [req.params.id]
    );
    if (rows.length === 0) {
      return sendError(res, 404, "Pengguna tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail pengguna ditemukan", rows[0]);
  })
);

// POST /api/pengguna
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      id_penduduk = null,
      nama_pengguna,
      email,
      kata_sandi,
      peran = "warga",
    } = req.body;

    if (!nama_pengguna || !email || !kata_sandi) {
      return sendError(res, 400, "Field nama_pengguna, email, dan kata_sandi wajib diisi");
    }

    const [result] = await pool.execute(
      `INSERT INTO pengguna (id_penduduk, nama_pengguna, email, kata_sandi, peran)
       VALUES (?, ?, ?, ?, ?)`,
      [id_penduduk || null, nama_pengguna, email, kata_sandi, peran]
    );

    return sendSuccess(res, 201, "Pengguna berhasil ditambahkan", {
      id_pengguna: result.insertId,
      id_penduduk: id_penduduk || null,
      nama_pengguna,
      email,
      peran,
    });
  })
);

// PUT /api/pengguna/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      id_penduduk = null,
      nama_pengguna,
      email,
      kata_sandi,
      peran = null,
    } = req.body;

    if (!nama_pengguna || !email || !kata_sandi) {
      return sendError(res, 400, "Field nama_pengguna, email, dan kata_sandi wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE pengguna
       SET id_penduduk = ?, nama_pengguna = ?, email = ?, kata_sandi = ?, peran = COALESCE(?, peran)
       WHERE id_pengguna = ?`,
      [id_penduduk || null, nama_pengguna, email, kata_sandi, peran, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pengguna tidak ditemukan");
    }

    return sendSuccess(res, 200, "Pengguna berhasil diperbarui", {
      id_pengguna: Number(req.params.id),
      id_penduduk: id_penduduk || null,
      nama_pengguna,
      email,
      peran,
    });
  })
);

// DELETE /api/pengguna/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM pengguna WHERE id_pengguna = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pengguna tidak ditemukan");
    }
    return sendSuccess(res, 200, "Pengguna berhasil dihapus");
  })
);

module.exports = router;
