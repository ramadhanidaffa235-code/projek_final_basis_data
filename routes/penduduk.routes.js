const express = require("express");
const pool = require("../db");
const { sendSuccess, sendError, asyncHandler } = require("../helpers/responder");

const router = express.Router();

// GET /api/penduduk
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query("SELECT * FROM penduduk ORDER BY id_penduduk ASC");
    return sendSuccess(res, 200, "Daftar seluruh penduduk berhasil diambil", rows);
  })
);

// GET /api/penduduk/lengkap (INNER JOIN dusun)
router.get(
  "/lengkap",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        p.id_penduduk,
        p.nik,
        p.nama_lengkap,
        p.alamat_detail,
        p.rt,
        p.rw,
        p.jenis_kelamin,
        p.status_penduduk,
        d.nama_dusun,
        d.kepala_dusun
      FROM penduduk p
      INNER JOIN dusun d ON p.id_dusun = d.id_dusun
      ORDER BY p.id_penduduk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Data penduduk beserta nama dusun (INNER JOIN)", rows);
  })
);

// GET /api/penduduk/dengan-akun (LEFT OUTER JOIN pengguna)
router.get(
  "/dengan-akun",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        p.id_penduduk,
        p.nik,
        p.nama_lengkap,
        u.id_pengguna,
        u.email,
        u.peran
      FROM penduduk p
      LEFT OUTER JOIN pengguna u ON p.id_penduduk = u.id_penduduk
      ORDER BY p.id_penduduk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Data penduduk beserta akun pengguna (LEFT OUTER JOIN)", rows);
  })
);

// GET /api/penduduk/identitas (Character Functions)
router.get(
  "/identitas",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT
        id_penduduk,
        UPPER(nama_lengkap) AS nama_kapital,
        LOWER(status_penduduk) AS status_huruf_kecil,
        CONCAT(alamat_detail, ' RT ', rt, '/RW ', rw) AS alamat_lengkap,
        LEFT(nik, 6) AS kode_wilayah_nik,
        CHAR_LENGTH(nama_lengkap) AS panjang_nama
      FROM penduduk
      ORDER BY id_penduduk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Format identitas penduduk (Character Functions)", rows);
  })
);

// GET /api/penduduk/filter-dusun?ids=1,2,3 (IN)
router.get(
  "/filter-dusun",
  asyncHandler(async (req, res) => {
    const rawIds = req.query.ids ? String(req.query.ids) : "1,2,3";
    const idList = rawIds
      .split(",")
      .map((val) => Number(val.trim()))
      .filter((num) => Number.isInteger(num) && num > 0);

    if (idList.length === 0) {
      return sendError(res, 400, "Parameter ids tidak valid (contoh: ?ids=1,2,3)");
    }

    const placeholders = idList.map(() => "?").join(", ");
    const sql = `
      SELECT id_penduduk, nik, nama_lengkap, id_dusun, status_penduduk
      FROM penduduk
      WHERE id_dusun IN (${placeholders})
      ORDER BY id_dusun ASC, id_penduduk ASC
    `;
    const [rows] = await pool.execute(sql, idList);
    return sendSuccess(res, 200, "Filter penduduk berdasarkan daftar dusun (IN)", rows);
  })
);

// GET /api/penduduk/penerima-aktif (INTERSECT via IN)
router.get(
  "/penerima-aktif",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT DISTINCT p.id_penduduk, p.nik, p.nama_lengkap, p.status_penduduk
      FROM penduduk p
      WHERE p.status_penduduk = 'Aktif'
        AND p.id_penduduk IN (SELECT pb.id_penduduk FROM penerima_bantuan pb)
      ORDER BY p.id_penduduk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Penduduk aktif yang menerima bantuan (INTERSECT)", rows);
  })
);

// GET /api/penduduk/belum-terima-bantuan (EXCEPT via LEFT JOIN IS NULL)
router.get(
  "/belum-terima-bantuan",
  asyncHandler(async (_req, res) => {
    const sql = `
      SELECT p.id_penduduk, p.nik, p.nama_lengkap, p.status_penduduk
      FROM penduduk p
      LEFT JOIN penerima_bantuan pb ON p.id_penduduk = pb.id_penduduk
      WHERE p.status_penduduk = 'Aktif' AND pb.id_penduduk IS NULL
      ORDER BY p.id_penduduk ASC
    `;
    const [rows] = await pool.query(sql);
    return sendSuccess(res, 200, "Penduduk aktif yang belum menerima bantuan (EXCEPT)", rows);
  })
);

// GET /api/penduduk/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const [rows] = await pool.execute("SELECT * FROM penduduk WHERE id_penduduk = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return sendError(res, 404, "Penduduk tidak ditemukan");
    }
    return sendSuccess(res, 200, "Detail penduduk ditemukan", rows[0]);
  })
);

// POST /api/penduduk
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const {
      id_dusun,
      nik,
      nama_lengkap,
      alamat_detail,
      rt,
      rw,
      jenis_kelamin = "L",
      status_penduduk = "Aktif",
    } = req.body;

    if (!id_dusun || !nik || !nama_lengkap || !alamat_detail || !rt || !rw) {
      return sendError(
        res,
        400,
        "Field id_dusun, nik, nama_lengkap, alamat_detail, rt, dan rw wajib diisi"
      );
    }

    const [result] = await pool.execute(
      `INSERT INTO penduduk
        (id_dusun, nik, nama_lengkap, alamat_detail, rt, rw, jenis_kelamin, status_penduduk)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_dusun, nik, nama_lengkap, alamat_detail, rt, rw, jenis_kelamin, status_penduduk]
    );

    return sendSuccess(res, 201, "Data penduduk berhasil ditambahkan", {
      id_penduduk: result.insertId,
      id_dusun,
      nik,
      nama_lengkap,
      alamat_detail,
      rt,
      rw,
      jenis_kelamin,
      status_penduduk,
    });
  })
);

// PUT /api/penduduk/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      id_dusun,
      nik,
      nama_lengkap,
      alamat_detail,
      rt,
      rw,
      jenis_kelamin = "L",
      status_penduduk = "Aktif",
    } = req.body;

    if (!id_dusun || !nik || !nama_lengkap || !alamat_detail || !rt || !rw) {
      return sendError(
        res,
        400,
        "Field id_dusun, nik, nama_lengkap, alamat_detail, rt, dan rw wajib diisi"
      );
    }

    const [result] = await pool.execute(
      `UPDATE penduduk
       SET id_dusun = ?, nik = ?, nama_lengkap = ?, alamat_detail = ?, rt = ?, rw = ?, jenis_kelamin = ?, status_penduduk = ?
       WHERE id_penduduk = ?`,
      [
        id_dusun,
        nik,
        nama_lengkap,
        alamat_detail,
        rt,
        rw,
        jenis_kelamin,
        status_penduduk,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return sendError(res, 404, "Penduduk tidak ditemukan");
    }

    return sendSuccess(res, 200, "Data penduduk berhasil diperbarui", {
      id_penduduk: Number(req.params.id),
      id_dusun,
      nik,
      nama_lengkap,
      alamat_detail,
      rt,
      rw,
      jenis_kelamin,
      status_penduduk,
    });
  })
);

// DELETE /api/penduduk/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const [result] = await pool.execute("DELETE FROM penduduk WHERE id_penduduk = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return sendError(res, 404, "Penduduk tidak ditemukan");
    }
    return sendSuccess(res, 200, "Data penduduk berhasil dihapus");
  })
);

module.exports = router;
