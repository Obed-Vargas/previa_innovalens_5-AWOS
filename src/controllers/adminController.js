const { Usuario, Expediente, Venta, Producto, DetalleVenta } = require('../models');
const { sequelize } = require('../config/database');
const { QueryTypes, Op } = require('sequelize');
const bcrypt = require('bcryptjs');

// GET /admin  — Dashboard
exports.dashboard = async (req, res) => {
  try {
    const [totalUsuarios, totalExpedientes, totalProductos, totalVentas] = await Promise.all([
      Usuario.count({ where: { activo: true } }),
      Expediente.count({ where: { activo: true } }),
      Producto.count({ where: { activo: true } }),
      Venta.count({ where: { estado: 'completada' } })
    ]);

    // Ganancias del mes actual
    const ahora = new Date();
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    const ventasMes = await Venta.findAll({
      where: { estado: 'completada', createdAt: { [Op.gte]: inicioMes } },
      attributes: [[sequelize.fn('SUM', sequelize.col('total')), 'total']]
    });
    const gananciasMes = parseFloat(ventasMes[0]?.dataValues?.total || 0);

    // Ventas recientes
    const ventasRecientes = await Venta.findAll({
      limit: 8, order: [['createdAt','DESC']], where: { estado: 'completada' },
      include: [{ model: Usuario, as: 'usuario', attributes: ['nombre','apellido'], required: false }]
    });

    // Expedientes recientes
    const expedientesRecientes = await Expediente.findAll({
      limit: 5, order: [['createdAt','DESC']], where: { activo: true }
    });

    // Productos con stock bajo
    const stockBajo = await Producto.findAll({ where: { activo: true, stock: { [Op.lte]: sequelize.col('stock_minimo') } } });

    res.render('admin/dashboard', {
      titulo: 'Dashboard — Admin', totalUsuarios, totalExpedientes, totalProductos, totalVentas,
      gananciasMes, ventasRecientes, expedientesRecientes, stockBajo
    });
  } catch (err) { console.error(err); req.flash('error', 'Error en dashboard'); res.redirect('/'); }
};

// GET /admin/usuarios
exports.usuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({ where: { activo: true }, order: [['createdAt','DESC']] });
    res.render('admin/usuarios', { titulo: 'Gestión de Usuarios', usuarios });
  } catch (err) { console.error(err); res.redirect('/admin'); }
};

// PUT /admin/usuarios/:id — Cambiar rol / bloquear
exports.actualizarUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) { req.flash('error', 'Usuario no encontrado'); return res.redirect('/admin/usuarios'); }
    const { rol, bloqueado } = req.body;
    await usuario.update({ rol, bloqueado: bloqueado === 'true', intentos_login: bloqueado === 'false' ? 0 : usuario.intentos_login });
    req.flash('exito', 'Usuario actualizado');
    res.redirect('/admin/usuarios');
  } catch (err) { console.error(err); req.flash('error', 'Error al actualizar usuario'); res.redirect('/admin/usuarios'); }
};

// DELETE /admin/usuarios/:id
exports.eliminarUsuario = async (req, res) => {
  try {
    if (req.params.id == req.user.id) { req.flash('error', 'No puedes eliminarte a ti mismo'); return res.redirect('/admin/usuarios'); }
    await Usuario.update({ activo: false }, { where: { id: req.params.id } });
    req.flash('exito', 'Usuario desactivado');
    res.redirect('/admin/usuarios');
  } catch (err) { console.error(err); res.redirect('/admin/usuarios'); }
};

// GET /admin/reportes
exports.reportes = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const fechaDesde = desde ? new Date(desde) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const fechaHasta = hasta ? new Date(hasta) : new Date();

    const ventas = await Venta.findAll({
      where: { estado: 'completada', createdAt: { [Op.between]: [fechaDesde, fechaHasta] } },
      include: [{ model: DetalleVenta, as: 'detalles', include: [{ model: Producto, as: 'producto', attributes: ['nombre'] }] },
                { model: Usuario, as: 'usuario', attributes: ['nombre','apellido'], required: false }],
      order: [['createdAt','DESC']]
    });

    const totalGanancias = ventas.reduce((s, v) => s + parseFloat(v.total), 0);
    res.render('admin/reportes', { titulo: 'Reportes de Ventas', ventas, totalGanancias, desde: desde || '', hasta: hasta || '' });
  } catch (err) { console.error(err); res.redirect('/admin'); }
};

// POST /admin/usuarios — Crear nuevo usuario (Admin only)
exports.postNuevoUsuario = async (req, res) => {
  try {
    const { nombre, apellido, email, password, rol } = req.body;
    
    const existe = await Usuario.findOne({ where: { email } });
    if (existe) {
      req.flash('error', 'El correo ya está registrado');
      return res.redirect('/admin/usuarios');
    }

    const hash = await bcrypt.hash(password, 12);
    
    await Usuario.create({
      nombre,
      apellido: apellido || '',
      email,
      password_hash: hash,
      rol,
      activo: true // Los usuarios creados por el admin están activos por defecto
    });

    req.flash('exito', `Usuario ${nombre} creado correctamente como ${rol}`);
    res.redirect('/admin/usuarios');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error al crear el usuario');
    res.redirect('/admin/usuarios');
  }
};
