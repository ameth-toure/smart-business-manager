export function notFoundHandler(req, res, next) {
  res.status(404).json({ success: false, message: 'Route non trouvée' });
}

export function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Erreur interne du serveur';
  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }
  res.status(status).json({ success: false, message });
}
