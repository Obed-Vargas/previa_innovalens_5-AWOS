// Verificar que el usuario esté autenticado
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  req.flash('error', 'Debes iniciar sesión para acceder a esta página');
  res.redirect('/auth/login');
};

// Verificar que el usuario NO esté autenticado (para login/registro)
const isNotAuthenticated = (req, res, next) => {
  if (!req.isAuthenticated()) return next();
  res.redirect('/');
};

module.exports = { isAuthenticated, isNotAuthenticated };
