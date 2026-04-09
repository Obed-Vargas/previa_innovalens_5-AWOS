const express   = require('express');
const router    = express.Router();
const passport  = require('passport');
const auth      = require('../controllers/authController');
const { isNotAuthenticated } = require('../middlewares/auth');

router.get('/login',  isNotAuthenticated, auth.getLogin);
router.post('/login', auth.postLogin);

router.get('/registro',  isNotAuthenticated, auth.getRegistro);
router.post('/registro', auth.postRegistro);

router.get('/logout', auth.logout);

// ── Confirmación de cuenta ────────────────────────────────────────────────────
router.get('/confirmar/:token', auth.confirmarCuenta);

// ── Recuperación de contraseña ────────────────────────────────────────────────
router.get('/olvide-password',        isNotAuthenticated, auth.getOlvidePassword);
router.post('/olvide-password',       auth.postOlvidePassword);
router.get('/olvide-password/:token', isNotAuthenticated, auth.getResetPassword);
router.post('/olvide-password/:token', auth.postResetPassword);

// ── Google OAuth ──────────────────────────────────────────────────────────────
router.get('/google',          passport.authenticate('google', { scope: ['profile','email'] }));
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/auth/login', failureFlash: true }), auth.oauthSuccess);

// ── GitHub OAuth ──────────────────────────────────────────────────────────────
router.get('/github',          passport.authenticate('github'));
router.get('/github/callback', passport.authenticate('github', { failureRedirect: '/auth/login' }), auth.oauthSuccess);

// ── Facebook OAuth ────────────────────────────────────────────────────────────
router.get('/facebook',          passport.authenticate('facebook'));
router.get('/facebook/callback', passport.authenticate('facebook', { failureRedirect: '/auth/login' }), auth.oauthSuccess);

module.exports = router;
