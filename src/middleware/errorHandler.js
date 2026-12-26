// needs all 4 args
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ error: { status: 400, message: 'Invalid JSON in request body' } });
    return;
  }

  if (err.status >= 400 && err.status < 500) {
    const { status, message, details } = err;
    res.status(status).json({ error: { status, message, details } });
    return;
  }

  console.error(`Request ${req.id} failed:`, err);
  res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id },
  });
}

module.exports = errorHandler;
