const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/dusun
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query("SELECT * FROM dusun ORDER BY id_dusun ASC");
    return sendSuccess(res, 200, "Daftar seluruh dusun berhasil diambil", rows);
  })
);

// GET /api/dusun/matriks-pupuk (CROSS JOIN)
router.get(
  "/matriks-pupuk",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        d.id_dusun,
        d.nama_dusun,
        pp.kode_pupuk,
        pp.nama_pupuk,
        pp.harga_satuan
      FROM dusun d
      CROSS JOIN pupuk pp
      ORDER BY d.id_dusun ASC, pp.id_pupuk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Matriks distribusi pupuk per dusun (CROSS JOIN)", rows);
  })
);

// GET /api/dusun/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM dusun WHERE id_dusun = ?", [req.params.id]);
    if (rows.length === 0) {
      return sendError(res, 404, "Dusun tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail dusun ditemukan", rows[0]);
  })
);

// POST /api/dusun
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { nama_dusun, kepala_dusun = null } = req.body;
    if (!nama_dusun) {
      return sendError(res, 400, "Field nama_dusun wajib diisi");
    }
    const [result] = await pool.execute(
      "INSERT INTO dusun (nama_dusun, kepala_dusun) VALUES (?, ?)",
      [nama_dusun, kepala_dusun]
    );
    return sendSuccess(res, 201, "Dusun berhasil ditambahkan", {
      id_dusun: result.insertId,
      nama_dusun,
      kepala_dusun,
    });
  })
);

// PUT /api/dusun/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { nama_dusun, kepala_dusun = null } = req.body;
    if (!nama_dusun) {
      return sendError(res, 400, "Field nama_dusun wajib diisi");
    }
    const [result] = await pool.execute(
      "UPDATE dusun SET nama_dusun = ?, kepala_dusun = ? WHERE id_dusun = ?",
      [nama_dusun, kepala_dusun, req.params.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Dusun tidak ditemukan");
    }
    return sendSuccess(res, 200, "Dusun berhasil diperbarui", {
      id_dusun: Number(req.params.id),
      nama_dusun,
      kepala_dusun,
    });
  })
);

// DELETE /api/dusun/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM dusun WHERE id_dusun = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Dusun tidak ditemukan");
    }
    return sendSuccess(res, 200, "Dusun berhasil dihapus");
  })
);

module.exports = router;
