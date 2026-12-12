const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/jenis-surat
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query("SELECT * FROM jenis_surat ORDER BY id_jenis_surat ASC");
    return sendSuccess(res, 200, "Daftar jenis surat berhasil diambil", rows);
  })
);

// GET /api/jenis-surat/ringkasan-pengajuan (RIGHT OUTER JOIN)
router.get(
  "/ringkasan-pengajuan",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        js.id_jenis_surat,
        js.kode_surat,
        js.nama_jenis_surat,
        ps.id_pengajuan_surat,
        ps.nomor_surat,
        ps.status_surat
      FROM pengajuan_surat ps
      RIGHT OUTER JOIN jenis_surat js ON ps.id_jenis_surat = js.id_jenis_surat
      ORDER BY js.id_jenis_surat ASC, ps.id_pengajuan_surat ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Ringkasan pengajuan per jenis surat (RIGHT OUTER JOIN)", rows);
  })
);

// GET /api/jenis-surat/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM jenis_surat WHERE id_jenis_surat = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return sendError(res, 404, "Jenis surat tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail jenis surat ditemukan", rows[0]);
  })
);

// POST /api/jenis-surat
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { kode_surat, nama_jenis_surat, deskripsi = null } = req.body;
    if (!kode_surat || !nama_jenis_surat) {
      return sendError(res, 400, "Field kode_surat dan nama_jenis_surat wajib diisi");
    }

    const [result] = await pool.execute(
      "INSERT INTO jenis_surat (kode_surat, nama_jenis_surat, deskripsi) VALUES (?, ?, ?)",
      [kode_surat, nama_jenis_surat, deskripsi]
    );

    return sendSuccess(res, 201, "Jenis surat berhasil ditambahkan", {
      id_jenis_surat: result.insertId,
      kode_surat,
      nama_jenis_surat,
      deskripsi,
    });
  })
);

// PUT /api/jenis-surat/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { kode_surat, nama_jenis_surat, deskripsi = null } = req.body;
    if (!kode_surat || !nama_jenis_surat) {
      return sendError(res, 400, "Field kode_surat dan nama_jenis_surat wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE jenis_surat
       SET kode_surat = ?, nama_jenis_surat = ?, deskripsi = ?
       WHERE id_jenis_surat = ?`,
      [kode_surat, nama_jenis_surat, deskripsi, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Jenis surat tidak ditemukan");
    }

    return sendSuccess(res, 200, "Jenis surat berhasil diperbarui", {
      id_jenis_surat: Number(req.params.id),
      kode_surat,
      nama_jenis_surat,
      deskripsi,
    });
  })
);

// DELETE /api/jenis-surat/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM jenis_surat WHERE id_jenis_surat = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Jenis surat tidak ditemukan");
    }
    return sendSuccess(res, 200, "Jenis surat berhasil dihapus");
  })
);

module.exports = router;
