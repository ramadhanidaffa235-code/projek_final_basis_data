const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/berita
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT b.*, u.nama_pengguna AS penulis
      FROM berita b
      INNER JOIN pengguna u ON b.id_penulis = u.id_pengguna
      ORDER BY b.id_berita DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Daftar berita desa berhasil diambil", rows);
  })
);

// GET /api/berita/pengumuman-gabungan (UNION)
router.get(
  "/pengumuman-gabungan",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT judul, 'Berita' AS kategori, tgl_buat AS tanggal
      FROM berita
      UNION
      SELECT judul, 'Bantuan Sosial' AS kategori, tgl_buat AS tanggal
      FROM bantuan_sosial
      ORDER BY tanggal DESC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Gabungan berita dan bantuan sosial (UNION)", rows);
  })
);

// GET /api/berita/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM berita WHERE id_berita = ?", [req.params.id]);
    if (rows.length === 0) {
      return sendError(res, 404, "Berita tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail berita ditemukan", rows[0]);
  })
);

// POST /api/berita
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { id_penulis, judul, isi } = req.body;
    if (!id_penulis || !judul || !isi) {
      return sendError(res, 400, "Field id_penulis, judul, dan isi wajib diisi");
    }

    const [result] = await pool.execute(
      "INSERT INTO berita (id_penulis, judul, isi) VALUES (?, ?, ?)",
      [id_penulis, judul, isi]
    );

    return sendSuccess(res, 201, "Berita berhasil dipublikasikan", {
      id_berita: result.insertId,
      id_penulis,
      judul,
      isi,
    });
  })
);

// PUT /api/berita/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { id_penulis, judul, isi } = req.body;
    if (!id_penulis || !judul || !isi) {
      return sendError(res, 400, "Field id_penulis, judul, dan isi wajib diisi");
    }

    const [result] = await pool.execute(
      "UPDATE berita SET id_penulis = ?, judul = ?, isi = ? WHERE id_berita = ?",
      [id_penulis, judul, isi, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Berita tidak ditemukan");
    }

    return sendSuccess(res, 200, "Berita berhasil diperbarui", {
      id_berita: Number(req.params.id),
      id_penulis,
      judul,
      isi,
    });
  })
);

// DELETE /api/berita/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM berita WHERE id_berita = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Berita tidak ditemukan");
    }
    return sendSuccess(res, 200, "Berita berhasil dihapus");
  })
);

module.exports = router;
