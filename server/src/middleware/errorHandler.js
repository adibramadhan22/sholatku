export function notFoundHandler(req, res, next) {
  res.status(404).json({ success: false, message: `Rute tidak ditemukan: ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const message = err.isOperational ? err.message : (statusCode === 500 ? 'Terjadi kesalahan pada server' : err.message);

  if (!err.isOperational) {
    console.error('[UNHANDLED ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
    ...(process.env.NODE_ENV === 'development' && !err.isOperational ? { stack: err.stack } : {})
  });
}
