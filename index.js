require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const morgan = require('morgan');
const methodOverride = require('method-override');
const flash = require('connect-flash');
const path = require('path');
const rateLimit = require('express-rate-limit');

require('./src/config/passport');
const { sequelize } = require('./src/config/database');

const indexRouter      = require('./src/routes/index');
const authRouter       = require('./src/routes/auth');
const expedientesRouter = require('./src/routes/expedientes');
const productosRouter  = require('./src/routes/productos');
const ventasRouter     = require('./src/routes/ventas');
const adminRouter      = require('./src/routes/admin');
const apiRouter        = require('./src/routes/api');

const app = express();

// ── Vista ────────────────────────────────────────────────────────────────────
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// ── Estáticos ────────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Body + Method Override ───────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

// ── Logging ───────────────────────────────────────────────────────────────────
app.use(morgan('dev'));

// ── Rate Limit ────────────────────────────────────────────────────────────────
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// ── Sesión ────────────────────────────────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'innovalens_dev_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// ── Flash ─────────────────────────────────────────────────────────────────────
app.use(flash());

// ── Passport ──────────────────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

// ── Variables globales para vistas ───────────────────────────────────────────
app.use((req, res, next) => {
  res.locals.usuario  = req.user || null;
  res.locals.exito    = req.flash('exito');
  res.locals.error    = req.flash('error');
  res.locals.info     = req.flash('info');
  next();
});

// ── Rutas ─────────────────────────────────────────────────────────────────────
app.use('/',            indexRouter);
app.use('/auth',        authRouter);
app.use('/expedientes', expedientesRouter);
app.use('/productos',   productosRouter);
app.use('/ventas',      ventasRouter);
app.use('/admin',       adminRouter);
app.use('/api/v1',      apiRouter);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('error', { titulo: 'Página no encontrada', mensaje: 'La ruta solicitada no existe.', codigo: 404 });
});

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌', err.stack);
  res.status(err.status || 500).render('error', {
    titulo: 'Error del servidor',
    mensaje: process.env.NODE_ENV === 'development' ? err.message : 'Ocurrió un error inesperado.',
    codigo: err.status || 500
  });
});

// ── Arranque ──────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a MySQL OK');
    await sequelize.sync({ alter: true });
    console.log('✅ Modelos sincronizados');
    app.listen(PORT, () => {
      console.log('');
      console.log('  👁️  INNOVALENS — Sistema de Gestión para Óptica');
      console.log('  ─────────────────────────────────────────────────');
      console.log(`  🚀 Servidor: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Error al iniciar:', err.message);
    process.exit(1);
  }
})();
