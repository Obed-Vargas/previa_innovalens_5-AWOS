const nodemailer = require('nodemailer');

const emailRegistro = async (datos) => {
  const { email, nombre, token } = datos;

  const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  // Enviar el email
  await transport.sendMail({
    from: '"Innovalens" <no-reply@innovalens.com>',
    to: email,
    subject: 'Confirma tu cuenta en Innovalens',
    text: `Hola ${nombre}, confirma tu cuenta en Innovalens`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff; border-radius: 16px; border: 1px solid #f1f5f9;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #0f172a; font-size: 24px; font-weight: 800; margin: 0;">Innovalens</h1>
          <p style="color: #64748b; font-size: 14px; margin-top: 5px;">Gestión de Óptica en Xicotepec</p>
        </div>
        
        <div style="background: linear-gradient(135deg, #3b82f6 0%, #d946ef 100%); padding: 40px; border-radius: 12px; text-align: center; color: #ffffff; margin-bottom: 30px;">
          <h2 style="margin: 0; font-size: 28px; font-weight: 800;">¡Bienvenido/a, ${nombre}!</h2>
          <p style="font-size: 16px; margin-top: 10px; opacity: 0.9;">Estamos emocionados de tenerte con nosotros. Por favor, confirma tu cuenta para comenzar.</p>
          
          <div style="margin-top: 30px;">
            <a href="${process.env.APP_URL || 'http://localhost:24014'}/auth/confirmar/${token}" 
               style="display: inline-block; background-color: #ffffff; color: #0f172a; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
               Confirmar Cuenta
            </a>
          </div>
        </div>
        
        <div style="color: #475569; font-size: 14px; line-height: 1.6;">
          <p>Si no creaste esta cuenta, puedes ignorar este mensaje de forma segura.</p>
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;">
          <p style="text-align: center; color: #94a3b8; font-size: 12px;">© ${new Date().getFullYear()} Innovalens. Todos los derechos reservados.</p>
        </div>
      </div>
    `
  });
};

const emailOlvidePassword = async (datos) => {
  const { email, nombre, token } = datos;

  const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transport.sendMail({
    from: '"Innovalens" <no-reply@innovalens.com>',
    to: email,
    subject: 'Restablece tu contraseña - Innovalens',
    text: `Hola ${nombre}, restablece tu contraseña en Innovalens`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff; border-radius: 16px; border: 1px solid #f1f5f9;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #0f172a; font-size: 24px; font-weight: 800; margin: 0;">Innovalens</h1>
        </div>
        
        <div style="background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%); padding: 40px; border-radius: 12px; text-align: center; color: #ffffff; margin-bottom: 30px;">
          <h2 style="margin: 0; font-size: 24px; font-weight: 800;">Solicitud de nueva contraseña</h2>
          <p style="font-size: 16px; margin-top: 10px; opacity: 0.9;">Hola ${nombre}, has solicitado restablecer tu acceso. Haz clic en el botón de abajo.</p>
          
          <div style="margin-top: 30px;">
            <a href="${process.env.APP_URL || 'http://localhost:24014'}/auth/olvide-password/${token}" 
               style="display: inline-block; background-color: #ffffff; color: #0f172a; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px;">
               Cambiar Contraseña
            </a>
          </div>
        </div>
        
        <p style="color: #475569; font-size: 14px; text-align: center;">Si tú no solicitaste este cambio, ignora este mensaje.</p>
        <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 30px;">© ${new Date().getFullYear()} Innovalens.</p>
      </div>
    `
  });
};

const emailCuentaBloqueada = async (datos) => {
  const { email, nombre, token } = datos;

  const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transport.sendMail({
    from: '"Seguridad Innovalens" <security@innovalens.com>',
    to: email,
    subject: 'ALERTA: Cuenta bloqueada por seguridad',
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff;">
        <div style="border: 2px solid #ef4444; border-radius: 16px; overflow: hidden;">
          <div style="background-color: #ef4444; color: #ffffff; padding: 20px; text-align: center;">
            <h2 style="margin: 0; font-size: 20px; font-weight: 800;">Actividad sospechosa detectada</h2>
          </div>
          
          <div style="padding: 30px; text-align: center; color: #1e293b;">
            <p>Hola <strong>${nombre}</strong>,</p>
            <p>Tu cuenta ha sido bloqueada temporalmente tras detectar 5 intentos fallidos de inicio de sesión.</p>
            <p style="background-color: #fff1f2; padding: 15px; border-radius: 8px; border: 1px solid #fecdd3; color: #be123c; margin: 20px 0;">
              Por tu seguridad, hemos inhabilitado el acceso hasta que verifiques tu identidad.
            </p>
            
            <div style="margin-top: 30px;">
              <a href="${process.env.APP_URL || 'http://localhost:24014'}/auth/confirmar/${token}" 
                 style="display: inline-block; background-color: #0f172a; color: #ffffff; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 700;">
                 Desbloquear mi cuenta
              </a>
            </div>
            
            <p style="margin-top: 25px; font-size: 13px; color: #64748b;">
              Si no fuiste tú, te recomendamos cambiar tu contraseña inmediatamente una vez desbloqueada la cuenta.
            </p>
          </div>
        </div>
      </div>
    `
  });
};

module.exports = {
  emailRegistro,
  emailOlvidePassword,
  emailCuentaBloqueada
};
