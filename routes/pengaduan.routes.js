const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/pengaduan
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query("SELECT * FROM pengaduan ORDER BY id_pengaduan DESC");
    return sendSuccess(res, 200, "Daftar pengaduan warga berhasil diambil", rows);
  })
);

// GET /api/pengaduan/detail
router.get(
  "/detail",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        pg.id_pengaduan,
        u.nama_pengguna AS pelapor,
        adm.nama_pengguna AS petugas_penangan,
        pg.judul,
        pg.isi,
        pg.tanggapan,
        pg.status_pengaduan,
        pg.tgl_buat
      FROM pengaduan pg
      INNER JOIN pengguna u ON pg.id_pengguna = u.id_pengguna
      LEFT JOIN pengguna adm ON pg.ditangani_oleh = adm.id_pengguna
      ORDER BY pg.id_pengaduan DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Detail pengaduan beserta pelapor dan penangan", rows);
  })
);

// GET /api/pengaduan/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM pengaduan WHERE id_pengaduan = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return sendError(res, 404, "Pengaduan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail pengaduan ditemukan", rows[0]);
  })
);

// POST /api/pengaduan
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      id_pengguna,
      ditangani_oleh = null,
      judul,
      isi,
      tanggapan = null,
      status_pengaduan = "Menunggu",
    } = req.body;

    if (!id_pengguna || !judul || !isi) {
      return sendError(res, 400, "Field id_pengguna, judul, dan isi wajib diisi");
    }

    const [result] = await pool.execute(
      `INSERT INTO pengaduan (id_pengguna, ditangani_oleh, judul, isi, tanggapan, status_pengaduan)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_pengguna, ditangani_oleh || null, judul, isi, tanggapan, status_pengaduan]
    );

    return sendSuccess(res, 201, "Pengaduan berhasil dikirim", {
      id_pengaduan: result.insertId,
      id_pengguna,
      ditangani_oleh: ditangani_oleh || null,
      judul,
      isi,
      tanggapan,
      status_pengaduan,
    });
  })
);

// PUT /api/pengaduan/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      id_pengguna,
      ditangani_oleh = null,
      judul,
      isi,
      tanggapan = null,
      status_pengaduan = "Menunggu",
    } = req.body;

    if (!id_pengguna || !judul || !isi) {
      return sendError(res, 400, "Field id_pengguna, judul, dan isi wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE pengaduan
       SET id_pengguna = ?, ditangani_oleh = ?, judul = ?, isi = ?, tanggapan = ?, status_pengaduan = ?
       WHERE id_pengaduan = ?`,
      [id_pengguna, ditangani_oleh || null, judul, isi, tanggapan, status_pengaduan, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pengaduan tidak ditemukan");
    }

    return sendSuccess(res, 200, "Pengaduan berhasil diperbarui", {
      id_pengaduan: Number(req.params.id),
      id_pengguna,
      ditangani_oleh: ditangani_oleh || null,
      judul,
      isi,
      tanggapan,
      status_pengaduan,
    });
  })
);

// DELETE /api/pengaduan/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM pengaduan WHERE id_pengaduan = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pengaduan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Pengaduan berhasil dihapus");
  })
);

module.exports = router;
