export function notFoundHandler(req, res, next) {
  res.status(404).json({ message: 'Not Found' });
}

export function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const payload = { message: err.message || 'Internal Server Error' };

  if (err.errors && Array.isArray(err.errors)) {
    payload.details = err.errors.map(e => ({ msg: e.msg, param: e.param }));
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    payload.details = messages;
  }
  if (err.name === 'CastError') {
    payload.details = [`Invalid ${err.path}`];
  }

  res.status(status).json(payload);
}
