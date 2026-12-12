const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/detail-pesanan
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      "SELECT * FROM detail_pesanan ORDER BY id_detail_pesanan ASC"
    );
    return sendSuccess(res, 200, "Daftar detail pesanan berhasil diambil", rows);
  })
);

// GET /api/detail-pesanan/subtotal (Ekspresi Query: aritmetika & CASE WHEN)
router.get(
  "/subtotal",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        dp.id_detail_pesanan,
        dp.id_pesanan,
        ps.nomor_pesanan,
        pp.nama_pupuk,
        dp.jumlah,
        dp.harga_satuan_pesan,
        (dp.jumlah * dp.harga_satuan_pesan) AS subtotal,
        CASE
          WHEN (dp.jumlah * dp.harga_satuan_pesan) >= 300000 THEN 'Pesanan Besar'
          ELSE 'Pesanan Reguler'
        END AS kategori_pesanan
      FROM detail_pesanan dp
      INNER JOIN pesanan ps ON dp.id_pesanan = ps.id_pesanan
      INNER JOIN pupuk pp ON dp.id_pupuk = pp.id_pupuk
      ORDER BY dp.id_detail_pesanan ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Perhitungan subtotal & kategori pesanan (Ekspresi Query)", rows);
  })
);

// GET /api/detail-pesanan/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute(
      "SELECT * FROM detail_pesanan WHERE id_detail_pesanan = ?",
      [req.params.id]
    );
    if (rows.length === 0) {
      return sendError(res, 404, "Detail pesanan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail item pesanan ditemukan", rows[0]);
  })
);

// POST /api/detail-pesanan
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { id_pesanan, id_pupuk, jumlah, harga_satuan_pesan } = req.body;
    if (!id_pesanan || !id_pupuk || jumlah === undefined || harga_satuan_pesan === undefined) {
      return sendError(
        res,
        400,
        "Field id_pesanan, id_pupuk, jumlah, dan harga_satuan_pesan wajib diisi"
      );
    }

    const [result] = await pool.execute(
      `INSERT INTO detail_pesanan (id_pesanan, id_pupuk, jumlah, harga_satuan_pesan)
       VALUES (?, ?, ?, ?)`,
      [id_pesanan, id_pupuk, jumlah, harga_satuan_pesan]
    );

    return sendSuccess(res, 201, "Detail pesanan berhasil ditambahkan", {
      id_detail_pesanan: result.insertId,
      id_pesanan,
      id_pupuk,
      jumlah,
      harga_satuan_pesan,
    });
  })
);

// PUT /api/detail-pesanan/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { id_pesanan, id_pupuk, jumlah, harga_satuan_pesan } = req.body;
    if (!id_pesanan || !id_pupuk || jumlah === undefined || harga_satuan_pesan === undefined) {
      return sendError(
        res,
        400,
        "Field id_pesanan, id_pupuk, jumlah, dan harga_satuan_pesan wajib diisi"
      );
    }

    const [result] = await pool.execute(
      `UPDATE detail_pesanan
       SET id_pesanan = ?, id_pupuk = ?, jumlah = ?, harga_satuan_pesan = ?
       WHERE id_detail_pesanan = ?`,
      [id_pesanan, id_pupuk, jumlah, harga_satuan_pesan, req.params.id]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Detail pesanan tidak ditemukan");
    }

    return sendSuccess(res, 200, "Detail pesanan berhasil diperbarui", {
      id_detail_pesanan: Number(req.params.id),
      id_pesanan,
      id_pupuk,
      jumlah,
      harga_satuan_pesan,
    });
  })
);

// DELETE /api/detail-pesanan/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute(
      "DELETE FROM detail_pesanan WHERE id_detail_pesanan = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Detail pesanan tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail pesanan berhasil dihapus");
  })
);

module.exports = router;
