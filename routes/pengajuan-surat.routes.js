const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/pengajuan-surat
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      "SELECT * FROM pengajuan_surat ORDER BY id_pengajuan_surat DESC"
    );
    return sendSuccess(res, 200, "Daftar pengajuan surat berhasil diambil", rows);
  })
);

// GET /api/pengajuan-surat/detail
router.get(
  "/detail",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        ps.id_pengajuan_surat,
        ps.nomor_surat,
        js.kode_surat,
        js.nama_jenis_surat,
        u.nama_pengguna AS pemohon,
        adm.nama_pengguna AS pemroses,
        ps.keperluan,
        ps.status_surat,
        ps.catatan_admin,
        ps.tgl_buat
      FROM pengajuan_surat ps
      INNER JOIN pengguna u ON ps.id_pengguna = u.id_pengguna
      INNER JOIN jenis_surat js ON ps.id_jenis_surat = js.id_jenis_surat
      LEFT JOIN pengguna adm ON ps.diproses_oleh = adm.id_pengguna
      ORDER BY ps.id_pengajuan_surat DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Detail pengajuan surat lengkap", rows);
  })
);

// GET /api/pengajuan-surat/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute(
      "SELECT * FROM pengajuan_surat WHERE id_pengajuan_surat = ?",
      [req.params.id]
    );
    if (rows.length === 0) {
      return sendError(res, 404, "Pengajuan surat tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail pengajuan surat ditemukan", rows[0]);
  })
);

// POST /api/pengajuan-surat
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      id_pengguna,
      id_jenis_surat,
      diproses_oleh = null,
      nomor_surat = null,
      keperluan,
      status_surat = "Menunggu",
      catatan_admin = null,
    } = req.body;

    if (!id_pengguna || !id_jenis_surat || !keperluan) {
      return sendError(res, 400, "Field id_pengguna, id_jenis_surat, dan keperluan wajib diisi");
    }

    const [result] = await pool.execute(
      `INSERT INTO pengajuan_surat
        (id_pengguna, id_jenis_surat, diproses_oleh, nomor_surat, keperluan, status_surat, catatan_admin)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id_pengguna,
        id_jenis_surat,
        diproses_oleh || null,
        nomor_surat || null,
        keperluan,
        status_surat,
        catatan_admin,
      ]
    );

    return sendSuccess(res, 201, "Pengajuan surat berhasil dibuat", {
      id_pengajuan_surat: result.insertId,
      id_pengguna,
      id_jenis_surat,
      diproses_oleh: diproses_oleh || null,
      nomor_surat: nomor_surat || null,
      keperluan,
      status_surat,
      catatan_admin,
    });
  })
);

// PUT /api/pengajuan-surat/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      id_pengguna,
      id_jenis_surat,
      diproses_oleh = null,
      nomor_surat = null,
      keperluan,
      status_surat = "Menunggu",
      catatan_admin = null,
    } = req.body;

    if (!id_pengguna || !id_jenis_surat || !keperluan) {
      return sendError(res, 400, "Field id_pengguna, id_jenis_surat, dan keperluan wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE pengajuan_surat
       SET id_pengguna = ?, id_jenis_surat = ?, diproses_oleh = ?, nomor_surat = ?, keperluan = ?, status_surat = ?, catatan_admin = ?
       WHERE id_pengajuan_surat = ?`,
      [
        id_pengguna,
        id_jenis_surat,
        diproses_oleh || null,
        nomor_surat || null,
        keperluan,
        status_surat,
        catatan_admin,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pengajuan surat tidak ditemukan");
    }

    return sendSuccess(res, 200, "Pengajuan surat berhasil diperbarui", {
      id_pengajuan_surat: Number(req.params.id),
      id_pengguna,
      id_jenis_surat,
      diproses_oleh: diproses_oleh || null,
      nomor_surat: nomor_surat || null,
      keperluan,
      status_surat,
      catatan_admin,
    });
  })
);

// DELETE /api/pengajuan-surat/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute(
      "DELETE FROM pengajuan_surat WHERE id_pengajuan_surat = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Pengajuan surat tidak ditemukan");
    }
    return sendSuccess(res, 200, "Pengajuan surat berhasil dihapus");
  })
);

module.exports = router;
