const express = require("express");
const { sendSuccess, sendError, errorMiddleware } = require("./helpers/responder");

const dusunRoutes = require("./routes/dusun.routes");
const pendudukRoutes = require("./routes/penduduk.routes");
const penggunaRoutes = require("./routes/pengguna.routes");
const pupukRoutes = require("./routes/pupuk.routes");
const pesananRoutes = require("./routes/pesanan.routes");
const detailPesananRoutes = require("./routes/detail-pesanan.routes");
const jenisSuratRoutes = require("./routes/jenis-surat.routes");
const pengajuanSuratRoutes = require("./routes/pengajuan-surat.routes");
const pengaduanRoutes = require("./routes/pengaduan.routes");
const beritaRoutes = require("./routes/berita.routes");
const bantuanSosialRoutes = require("./routes/bantuan-sosial.routes");
const penerimaBantuanRoutes = require("./routes/penerima-bantuan.routes");
const laporanRoutes = require("./routes/laporan.routes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

app.get("/", (_req, res) => {
  return sendSuccess(res, 200, "Smart Village API aktif", {
    database: "smart_village",
    endpoints: [
      "/api/dusun",
      "/api/penduduk",
      "/api/pengguna",
      "/api/pupuk",
      "/api/pesanan",
      "/api/detail-pesanan",
      "/api/jenis-surat",
      "/api/pengajuan-surat",
      "/api/pengaduan",
      "/api/berita",
      "/api/bantuan-sosial",
      "/api/penerima-bantuan",
      "/api/laporan",
    ],
  });
});

app.use("/api/dusun", dusunRoutes);
app.use("/api/penduduk", pendudukRoutes);
app.use("/api/pengguna", penggunaRoutes);
app.use("/api/pupuk", pupukRoutes);
app.use("/api/pesanan", pesananRoutes);
app.use("/api/detail-pesanan", detailPesananRoutes);
app.use("/api/jenis-surat", jenisSuratRoutes);
app.use("/api/pengajuan-surat", pengajuanSuratRoutes);
app.use("/api/pengaduan", pengaduanRoutes);
app.use("/api/berita", beritaRoutes);
app.use("/api/bantuan-sosial", bantuanSosialRoutes);
app.use("/api/penerima-bantuan", penerimaBantuanRoutes);
app.use("/api/laporan", laporanRoutes);

app.use((_req, res) => {
  return sendError(res, 404, "Endpoint tidak ditemukan");
});

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Smart Village API berjalan di http://localhost:${PORT}`);
});
