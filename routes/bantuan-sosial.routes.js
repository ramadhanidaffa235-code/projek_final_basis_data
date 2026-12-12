const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/bantuan-sosial
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query("SELECT * FROM bantuan_sosial ORDER BY id_bantuan DESC");
    return sendSuccess(res, 200, "Daftar program bantuan sosial berhasil diambil", rows);
  })
);

// GET /api/bantuan-sosial/jadwal (Date Functions)
router.get(
  "/jadwal",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        id_bantuan,
        judul,
        tgl_penyaluran,
        YEAR(tgl_penyaluran) AS tahun,
        MONTH(tgl_penyaluran) AS bulan,
        DAY(tgl_penyaluran) AS hari,
        DATE_FORMAT(tgl_penyaluran, '%d-%m-%Y') AS format_indo,
        DATE_ADD(tgl_penyaluran, INTERVAL 7 DAY) AS batas_pengambilan,
        DATEDIFF(tgl_penyaluran, CURDATE()) AS sisa_hari
      FROM bantuan_sosial
      WHERE tgl_penyaluran IS NOT NULL
      ORDER BY tgl_penyaluran ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Jadwal penyaluran bantuan sosial (Date Functions)", rows);
  })
);

// GET /api/bantuan-sosial/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM bantuan_sosial WHERE id_bantuan = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return sendError(res, 404, "Program bantuan sosial tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail program bantuan sosial ditemukan", rows[0]);
  })
);

// POST /api/bantuan-sosial
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { dibuat_oleh, judul, keterangan, tgl_penyaluran = null } = req.body;
    if (!dibuat_oleh || !judul || !keterangan) {
      return sendError(res, 400, "Field dibuat_oleh, judul, dan keterangan wajib diisi");
    }

    const [result] = await pool.execute(
      `INSERT INTO bantuan_sosial (dibuat_oleh, judul, keterangan, tgl_penyaluran)
       VALUES (?, ?, ?, ?)`,
      [dibuat_oleh, judul, keterangan, tgl_penyaluran || null]
    );

    return sendSuccess(res, 201, "Program bantuan sosial berhasil ditambahkan", {
      id_bantuan: result.insertId,
      dibuat_oleh,
      judul,
      keterangan,
      tgl_penyaluran: tgl_penyaluran || null,
    });
  })
);

// PUT /api/bantuan-sosial/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { dibuat_oleh, judul, keterangan, tgl_penyaluran = null } = req.body;
    if (!dibuat_oleh || !judul || !keterangan) {
      return sendError(res, 400, "Field dibuat_oleh, judul, dan keterangan wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE bantuan_sosial
       SET dibuat_oleh = ?, judul = ?, keterangan = ?, tgl_penyaluran = ?
       WHERE id_bantuan = ?`,
      [dibuat_oleh, judul, keterangan, tgl_penyaluran || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Program bantuan sosial tidak ditemukan");
    }

    return sendSuccess(res, 200, "Program bantuan sosial berhasil diperbarui", {
      id_bantuan: Number(req.params.id),
      dibuat_oleh,
      judul,
      keterangan,
      tgl_penyaluran: tgl_penyaluran || null,
    });
  })
);

// DELETE /api/bantuan-sosial/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM bantuan_sosial WHERE id_bantuan = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Program bantuan sosial tidak ditemukan");
    }
    return sendSuccess(res, 200, "Program bantuan sosial berhasil dihapus");
  })
);

module.exports = router;
