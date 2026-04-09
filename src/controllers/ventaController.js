const { Venta, DetalleVenta, Carrito, Producto, Usuario } = require('../models');
const { sequelize } = require('../config/database');

// GET /ventas/carrito
exports.verCarrito = async (req, res) => {
  try {
    const where = req.user ? { usuario_id: req.user.id } : { session_id: req.session.id };
    const items = await Carrito.findAll({ where, include: [{ model: Producto, as: 'producto' }] });
    const total = items.reduce((sum, i) => sum + (i.producto.precio * i.cantidad), 0);
    res.render('carrito', { titulo: 'Mi Carrito', items, total });
  } catch (err) { console.error(err); res.redirect('/'); }
};

// POST /ventas/carrito/agregar
exports.agregarAlCarrito = async (req, res) => {
  try {
    const { producto_id, cantidad = 1 } = req.body;
    const producto = await Producto.findOne({ where: { id: producto_id, activo: true } });
    if (!producto) { req.flash('error', 'Producto no disponible'); return res.redirect('/'); }
    if (producto.stock < cantidad) { req.flash('error', 'Stock insuficiente'); return res.redirect('/'); }

    const where = req.user ? { usuario_id: req.user.id, producto_id } : { session_id: req.session.id, producto_id };
    const [item] = await Carrito.findOrCreate({ where, defaults: { cantidad: 0, session_id: req.session.id } });
    await item.update({ cantidad: item.cantidad + parseInt(cantidad) });
    req.flash('exito', `${producto.nombre} agregado al carrito`);
    res.redirect('/');
  } catch (err) { console.error(err); req.flash('error', 'Error al agregar'); res.redirect('/'); }
};

// DELETE /ventas/carrito/:id
exports.eliminarDelCarrito = async (req, res) => {
  try {
    await Carrito.destroy({ where: { id: req.params.id } });
    res.redirect('/ventas/carrito');
  } catch (err) { console.error(err); res.redirect('/ventas/carrito'); }
};

// POST /ventas/checkout
exports.checkout = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const where = req.user ? { usuario_id: req.user.id } : { session_id: req.session.id };
    const items = await Carrito.findAll({ where, include: [{ model: Producto, as: 'producto' }] });
    if (!items.length) { req.flash('error', 'Carrito vacío'); return res.redirect('/ventas/carrito'); }

    const subtotal = items.reduce((s, i) => s + (parseFloat(i.producto.precio) * i.cantidad), 0);
    const { metodo_pago = 'efectivo', cliente_nombre = req.user?.nombre || 'Invitado' } = req.body;

    const venta = await Venta.create({
      usuario_id: req.user?.id || null, cliente_nombre, subtotal, total: subtotal, metodo_pago, estado: 'completada'
    }, { transaction: t });

    for (const item of items) {
      await DetalleVenta.create({
        venta_id: venta.id, producto_id: item.producto_id,
        cantidad: item.cantidad, precio_unitario: item.producto.precio,
        subtotal: item.producto.precio * item.cantidad
      }, { transaction: t });
      await Producto.decrement('stock', { 
        by: item.cantidad, 
        where: { id: item.producto_id }, 
        transaction: t 
      });
    }

    await Carrito.destroy({ where, transaction: t });
    await t.commit();
    req.flash('exito', `Compra realizada. Folio: ${venta.numero_venta}`);
    res.redirect(`/ventas/confirmacion/${venta.id}`);
  } catch (err) { await t.rollback(); console.error(err); req.flash('error', 'Error al procesar compra'); res.redirect('/ventas/carrito'); }
};

// GET /ventas/confirmacion/:id
exports.confirmacion = async (req, res) => {
  try {
    const venta = await Venta.findByPk(req.params.id, { include: [{ model: DetalleVenta, as: 'detalles', include: [{ model: Producto, as: 'producto' }] }] });
    if (!venta) return res.redirect('/');
    res.render('confirmacion', { titulo: 'Compra Confirmada', venta });
  } catch (err) { console.error(err); res.redirect('/'); }
};
