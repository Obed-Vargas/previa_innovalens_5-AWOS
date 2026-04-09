const bcrypt   = require('bcryptjs');
const passport = require('passport');
const { Usuario } = require('../models');
const { emailRegistro, emailOlvidePassword, emailCuentaBloqueada } = require('../helpers/emails');
const crypto = require('crypto');

// GET /auth/login
exports.getLogin = (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/');
  res.render('login', { titulo: 'Iniciar Sesión', layout: 'layout' });
};

// POST /auth/login
exports.postLogin = (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.flash('error', info?.message || 'Credenciales incorrectas');
      return res.redirect('/auth/login');
    }
    req.logIn(user, (err2) => {
      if (err2) return next(err2);
      req.flash('exito', `¡Bienvenido/a, ${user.nombre}!`);
      // Redirigir según rol
      if (user.rol === 'admin')         return res.redirect('/admin');
      if (user.rol === 'optometrista')  return res.redirect('/expedientes');
      if (user.rol === 'mostrador')     return res.redirect('/productos');
      return res.redirect('/');
    });
  })(req, res, next);
};

// GET /auth/registro
exports.getRegistro = (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/');
  res.render('registro', { titulo: 'Crear Cuenta' });
};

// POST /auth/registro
exports.postRegistro = async (req, res) => {
  try {
    const { nombre, apellido, email, password, confirmar, telefono } = req.body;
    if (password !== confirmar) {
      req.flash('error', 'Las contraseñas no coinciden');
      return res.redirect('/auth/registro');
    }
    const existe = await Usuario.findOne({ where: { email } });
    if (existe) {
      req.flash('error', 'El correo ya está registrado');
      return res.redirect('/auth/registro');
    }
    const hash = await bcrypt.hash(password, 12);
    const token = crypto.randomBytes(32).toString('hex');
    
    await Usuario.create({ 
      nombre, 
      apellido: apellido || '', 
      email, 
      password_hash: hash, 
      telefono, 
      rol: 'cliente',
      token,
      activo: false // El usuario debe confirmar su cuenta
    });

    // Enviar email de confirmación
    await emailRegistro({ nombre, email, token });

    res.render('mensaje', {
      titulo: 'Confirma tu cuenta',
      mensaje: 'Hemos enviado un mensaje a tu correo con instrucciones para confirmar tu registro.',
      tipo: 'info'
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error al crear la cuenta. Intenta de nuevo.');
    res.redirect('/auth/registro');
  }
};

// GET /auth/confirmar/:token
exports.confirmarCuenta = async (req, res) => {
  const { token } = req.params;
  const usuario = await Usuario.findOne({ where: { token } });

  if (!usuario) {
    return res.render('mensaje', {
      titulo: 'Error al confirmar',
      mensaje: 'El token de confirmación no es válido o ya ha expirado.',
      tipo: 'error'
    });
  }

  // Activar cuenta, desbloquear y limpiar token
  usuario.token = null;
  usuario.activo = true;
  usuario.bloqueado = false;
  usuario.intentos_login = 0;
  await usuario.save();

  res.render('mensaje', {
    titulo: 'Cuenta Confirmada',
    mensaje: 'Tu cuenta ha sido activada con éxito. Ya puedes iniciar sesión.',
    tipo: 'exito'
  });
};

// GET /auth/olvide-password
exports.getOlvidePassword = (req, res) => {
  res.render('olvide-password', { titulo: 'Recuperar Acceso' });
};

// POST /auth/olvide-password
exports.postOlvidePassword = async (req, res) => {
  const { email } = req.body;
  const usuario = await Usuario.findOne({ where: { email } });

  if (!usuario) {
    req.flash('error', 'No existe una cuenta con ese correo');
    return res.redirect('/auth/olvide-password');
  }

  // Generar token temporal
  const token = crypto.randomBytes(32).toString('hex');
  usuario.token = token;
  await usuario.save();

  // Enviar email
  await emailOlvidePassword({ nombre: usuario.nombre, email: usuario.email, token });

  res.render('mensaje', {
    titulo: 'Correo Enviado',
    mensaje: 'Revisa tu bandeja de entrada para restablecer tu contraseña.',
    tipo: 'info'
  });
};

// GET /auth/olvide-password/:token
exports.getResetPassword = async (req, res) => {
  const { token } = req.params;
  const usuario = await Usuario.findOne({ where: { token } });

  if (!usuario) {
    return res.render('mensaje', {
      titulo: 'Enlace Inválido',
      mensaje: 'El enlace de recuperación no es válido. Solicita uno nuevo.',
      tipo: 'error'
    });
  }

  res.render('reset-password', { titulo: 'Nueva Contraseña' });
};

// POST /auth/olvide-password/:token
exports.postResetPassword = async (req, res) => {
  const { token } = req.params;
  const { password, confirmar } = req.body;

  if (password !== confirmar) {
    req.flash('error', 'Las contraseñas no coinciden');
    return res.redirect(req.originalUrl);
  }

  const usuario = await Usuario.findOne({ where: { token } });
  if (!usuario) return res.redirect('/auth/login');

  // Hashear nueva contraseña
  const hash = await bcrypt.hash(password, 12);
  usuario.password_hash = hash;
  usuario.token = null; // Limpiar token usado
  usuario.bloqueado = false; // Desbloquear si estaba bloqueado
  usuario.intentos_login = 0;
  await usuario.save();

  res.render('mensaje', {
    titulo: 'Contraseña Actualizada',
    mensaje: 'Tu nueva contraseña ha sido guardada. Ya puedes loguearte.',
    tipo: 'exito'
  });
};

// GET /auth/logout
exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.flash('info', 'Sesión cerrada correctamente');
    res.redirect('/auth/login');
  });
};

// OAuth callbacks — redirect según rol
exports.oauthSuccess = (req, res) => {
  req.flash('exito', `¡Bienvenido/a, ${req.user.nombre}!`);
  if (req.user.rol === 'admin')        return res.redirect('/admin');
  if (req.user.rol === 'optometrista') return res.redirect('/expedientes');
  if (req.user.rol === 'mostrador')    return res.redirect('/productos');
  res.redirect('/');
};

exports.oauthFail = (req, res) => {
  req.flash('error', 'Error al autenticar con proveedor externo');
  res.redirect('/auth/login');
};
