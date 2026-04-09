const passport    = require('passport');
const LocalStrategy  = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const bcrypt = require('bcryptjs');
const { emailCuentaBloqueada } = require('../helpers/emails');
const crypto = require('crypto');

// Lazy load para evitar circular deps
const getUsuario = () => require('../models').Usuario;

// ── Serialize / Deserialize ──────────────────────────────────────────────────
passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async (id, done) => {
  try {
    const user = await getUsuario().findByPk(id);
    done(null, user);
  } catch (err) { done(err); }
});

// ── Estrategia Local ─────────────────────────────────────────────────────────
passport.use(new LocalStrategy(
  { usernameField: 'email', passwordField: 'password' },
  async (email, password, done) => {
    try {
      const Usuario = getUsuario();
      const user = await Usuario.findOne({ where: { email } });

      if (!user) return done(null, false, { message: 'Correo no registrado' });
      if (user.bloqueado) return done(null, false, { message: 'Cuenta bloqueada. Contacta al administrador.' });
      if (!user.password_hash) return done(null, false, { message: 'Esta cuenta usa inicio de sesión social' });

      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) {
        const nuevosIntentos = (user.intentos_login || 0) + 1;
        const actualizar = { intentos_login: nuevosIntentos };
        
        if (nuevosIntentos >= 5) {
          actualizar.bloqueado = true;
          actualizar.token = crypto.randomBytes(32).toString('hex');
          
          // Enviar email de alerta y desbloqueo
          await emailCuentaBloqueada({ 
            nombre: user.nombre, 
            email: user.email, 
            token: actualizar.token 
          });
        }
        
        await user.update(actualizar);
        return done(null, false, { 
          message: nuevosIntentos >= 5 ? 'Cuenta bloqueada por seguridad. Revisa tu email.' : 'Contraseña incorrecta' 
        });
      }

      if (!user.activo) return done(null, false, { message: 'Debes confirmar tu cuenta antes de ingresar' });

      await user.update({ intentos_login: 0 });
      return done(null, user);
    } catch (err) { return done(err); }
  }
));

// ── Google OAuth ─────────────────────────────────────────────────────────────
const googleId = process.env.GOOGLE_CLIENT_ID;
if (googleId && googleId !== 'TU_GOOGLE_CLIENT_ID') {
  passport.use(new GoogleStrategy(
    { clientID: googleId, clientSecret: process.env.GOOGLE_CLIENT_SECRET, callbackURL: `${process.env.APP_URL}/auth/google/callback` },
    async (at, rt, profile, done) => {
      try {
        const Usuario = getUsuario();
        let user = await Usuario.findOne({ where: { oauth_id: profile.id, proveedor_oauth: 'google' } });
        if (!user) {
          const email = profile.emails?.[0]?.value;
          if (email) {
            user = await Usuario.findOne({ where: { email } });
            if (user) { await user.update({ oauth_id: profile.id, proveedor_oauth: 'google', avatar: profile.photos?.[0]?.value }); }
          }
          if (!user) {
            user = await Usuario.create({
              nombre: profile.name?.givenName || profile.displayName, apellido: profile.name?.familyName || '',
              email: email || `${profile.id}@google.com`, oauth_id: profile.id, proveedor_oauth: 'google',
              avatar: profile.photos?.[0]?.value, rol: 'cliente'
            });
          }
        }
        return done(null, user);
      } catch (err) { return done(err); }
    }
  ));
}

// ── GitHub OAuth ─────────────────────────────────────────────────────────────
const githubId = process.env.GITHUB_CLIENT_ID;
if (githubId && githubId !== 'TU_GITHUB_CLIENT_ID') {
  passport.use(new GitHubStrategy(
    { clientID: githubId, clientSecret: process.env.GITHUB_CLIENT_SECRET, callbackURL: `${process.env.APP_URL}/auth/github/callback`, scope: ['user:email'] },
    async (at, rt, profile, done) => {
      try {
        const Usuario = getUsuario();
        let user = await Usuario.findOne({ where: { oauth_id: profile.id.toString(), proveedor_oauth: 'github' } });
        if (!user) {
          const email = profile.emails?.[0]?.value || `${profile.username}@github.com`;
          user = await Usuario.findOne({ where: { email } });
          if (user) { await user.update({ oauth_id: profile.id.toString(), proveedor_oauth: 'github' }); }
          else {
            user = await Usuario.create({
              nombre: (profile.displayName || profile.username).split(' ')[0], apellido: (profile.displayName || '').split(' ').slice(1).join(' '),
              email, oauth_id: profile.id.toString(), proveedor_oauth: 'github', avatar: profile.photos?.[0]?.value, rol: 'cliente'
            });
          }
        }
        return done(null, user);
      } catch (err) { return done(err); }
    }
  ));
}

// ── Facebook OAuth ────────────────────────────────────────────────────────────
const fbId = process.env.FACEBOOK_APP_ID;
if (fbId && fbId !== 'TU_FACEBOOK_APP_ID') {
  passport.use(new FacebookStrategy(
    { clientID: fbId, clientSecret: process.env.FACEBOOK_APP_SECRET, callbackURL: `${process.env.APP_URL}/auth/facebook/callback`, profileFields: ['id','displayName','emails','photos'] },
    async (at, rt, profile, done) => {
      try {
        const Usuario = getUsuario();
        let user = await Usuario.findOne({ where: { oauth_id: profile.id, proveedor_oauth: 'facebook' } });
        if (!user) {
          const email = profile.emails?.[0]?.value || `${profile.id}@facebook.com`;
          user = await Usuario.findOne({ where: { email } });
          if (user) { await user.update({ oauth_id: profile.id, proveedor_oauth: 'facebook' }); }
          else {
            user = await Usuario.create({
              nombre: profile.displayName.split(' ')[0], apellido: profile.displayName.split(' ').slice(1).join(' '),
              email, oauth_id: profile.id, proveedor_oauth: 'facebook', rol: 'cliente'
            });
          }
        }
        return done(null, user);
      } catch (err) { return done(err); }
    }
  ));
}

module.exports = passport;
