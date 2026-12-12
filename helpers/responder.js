function sendSuccess(res, statusCode, message, data = null) {
  return res.status(statusCode).json({
    status: "success",
    message,
    data,
  });
}

function sendError(res, statusCode, message) {
  return res.status(statusCode).json({
    status: "error",
    message,
    data: null,
  });
}

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function errorMiddleware(err, req, res, _next) {
  if (err && err.code === "ER_DUP_ENTRY") {
    return sendError(res, 409, "Data duplikat terdeteksi pada kolom unik.");
  }
  if (err && err.code === "ER_NO_REFERENCED_ROW_2") {
    return sendError(res, 400, "Referensi foreign key tidak ditemukan.");
  }
  if (err && err.code === "ER_ROW_IS_REFERENCED_2") {
    return sendError(
      res,
      409,
      "Data tidak dapat dihapus karena masih direferensikan oleh tabel lain."
    );
  }
  if (err && err.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
    return sendError(res, 400, "Nilai tidak memenuhi aturan CHECK constraint.");
  }
  if (err && err.code === "WARN_DATA_TRUNCATED") {
    return sendError(res, 400, "Format atau nilai ENUM tidak valid.");
  }

  return sendError(
    res,
    500,
    `Kesalahan server internal: ${err ? err.message : "Unknown error"}`
  );
}

module.exports = {
  sendSuccess,
  sendError,
  asyncHandler,
  errorMiddleware,
};
