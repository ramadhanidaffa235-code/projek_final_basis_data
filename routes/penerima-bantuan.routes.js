const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/penerima-bantuan
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      "SELECT * FROM penerima_bantuan ORDER BY id_penerima_bantuan ASC"
    );
    return sendSuccess(res, 200, "Daftar penerima bantuan berhasil diambil", rows);
  })
);

// GET /api/penerima-bantuan/detail
router.get(
  "/detail",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        pb.id_penerima_bantuan,
        bs.judul AS program_bantuan,
        p.nik,
        p.nama_lengkap,
        d.nama_dusun,
        pb.status_penyaluran,
        pb.tgl_terima,
        pb.catatan
      FROM penerima_bantuan pb
      INNER JOIN bantuan_sosial bs ON pb.id_bantuan = bs.id_bantuan
      INNER JOIN penduduk p ON pb.id_penduduk = p.id_penduduk
      INNER JOIN dusun d ON p.id_dusun = d.id_dusun
      ORDER BY pb.id_penerima_bantuan ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Detail penerima bantuan beserta program dan dusun", rows);
  })
);

// GET /api/penerima-bantuan/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute(
      "SELECT * FROM penerima_bantuan WHERE id_penerima_bantuan = ?",
      [req.params.id]
    );
    if (rows.length === 0) {
      return sendError(res, 404, "Data penerima bantuan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail penerima bantuan ditemukan", rows[0]);
  })
);

// POST /api/penerima-bantuan
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      id_bantuan,
      id_penduduk,
      status_penyaluran = "Terdaftar",
      tgl_terima = null,
      catatan = null,
    } = req.body;

    if (!id_bantuan || !id_penduduk) {
      return sendError(res, 400, "Field id_bantuan dan id_penduduk wajib diisi");
    }

    const [result] = await pool.execute(
      `INSERT INTO penerima_bantuan (id_bantuan, id_penduduk, status_penyaluran, tgl_terima, catatan)
       VALUES (?, ?, ?, ?, ?)`,
      [id_bantuan, id_penduduk, status_penyaluran, tgl_terima || null, catatan]
    );

    return sendSuccess(res, 201, "Penerima bantuan berhasil didaftarkan", {
      id_penerima_bantuan: result.insertId,
      id_bantuan,
      id_penduduk,
      status_penyaluran,
      tgl_terima: tgl_terima || null,
      catatan,
    });
  })
);

// PUT /api/penerima-bantuan/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      id_bantuan,
      id_penduduk,
      status_penyaluran = "Terdaftar",
      tgl_terima = null,
      catatan = null,
    } = req.body;

    if (!id_bantuan || !id_penduduk) {
      return sendError(res, 400, "Field id_bantuan dan id_penduduk wajib diisi");
    }

    const [result] = await pool.execute(
      `UPDATE penerima_bantuan
       SET id_bantuan = ?, id_penduduk = ?, status_penyaluran = ?, tgl_terima = ?, catatan = ?
       WHERE id_penerima_bantuan = ?`,
      [id_bantuan, id_penduduk, status_penyaluran, tgl_terima || null, catatan, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Data penerima bantuan tidak ditemukan");
    }

    return sendSuccess(res, 200, "Data penerima bantuan berhasil diperbarui", {
      id_penerima_bantuan: Number(req.params.id),
      id_bantuan,
      id_penduduk,
      status_penyaluran,
      tgl_terima: tgl_terima || null,
      catatan,
    });
  })
);

// DELETE /api/penerima-bantuan/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute(
      "DELETE FROM penerima_bantuan WHERE id_penerima_bantuan = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Data penerima bantuan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Data penerima bantuan berhasil dihapus");
  })
);

module.exports = router;
