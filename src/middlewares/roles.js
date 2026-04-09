// Middleware de rol: acepta uno o más roles permitidos
const hasRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    req.flash('error', 'Iniciar sesión es requerido');
    return res.redirect('/auth/login');
  }
  if (roles.includes(req.user.rol)) return next();
  req.flash('error', 'No tienes permisos para acceder a esta sección');
  res.redirect('/');
};

// Alias de conveniencia
const soloAdmin        = hasRole('admin');
const soloOptometrista = hasRole('admin', 'optometrista');
const soloMostrador    = hasRole('admin', 'mostrador');

module.exports = { hasRole, soloAdmin, soloOptometrista, soloMostrador };
