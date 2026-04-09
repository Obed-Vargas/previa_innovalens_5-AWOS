const { Producto } = require('../models');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configurar multer para imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/productos');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `producto-${Date.now()}${ext}`);
  }
});
exports.upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true); else cb(new Error('Solo imágenes'));
}});

// GET /productos (gestión – mostrador/admin)
exports.index = async (req, res) => {
  try {
    const { q, cat } = req.query;
    const where = {};
    if (q)   where[Op.or] = [{ nombre: { [Op.like]: `%${q}%` } }];
    if (cat) where.categoria = cat;
    const productos = await Producto.findAll({ where, order: [['createdAt','DESC']] });
    res.render('productos/index', { titulo: 'Gestión de Productos', productos, q: q||'', cat: cat||'' });
  } catch (err) { console.error(err); req.flash('error', 'Error al cargar productos'); res.redirect('/'); }
};

// GET /productos/nuevo
exports.nuevo = (req, res) => res.render('productos/nuevo', { titulo: 'Nuevo Producto' });

// POST /productos
exports.crear = async (req, res) => {
  try {
    const { nombre, descripcion, precio, precio_costo, stock, stock_minimo, categoria } = req.body;
    const imagen_url = req.file ? `/uploads/productos/${req.file.filename}` : null;
    await Producto.create({ nombre, descripcion, precio, precio_costo, stock, stock_minimo, categoria, imagen_url, mostrador_id: req.user.id });
    req.flash('exito', 'Producto creado exitosamente');
    res.redirect('/productos');
  } catch (err) { console.error(err); req.flash('error', 'Error al crear producto'); res.redirect('/productos/nuevo'); }
};

// GET /productos/:id/editar
exports.editar = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) { req.flash('error', 'Producto no encontrado'); return res.redirect('/productos'); }
    res.render('productos/editar', { titulo: 'Editar Producto', producto });
  } catch (err) { console.error(err); res.redirect('/productos'); }
};

// PUT /productos/:id
exports.actualizar = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) { req.flash('error', 'Producto no encontrado'); return res.redirect('/productos'); }
    const { nombre, descripcion, precio, precio_costo, stock, stock_minimo, categoria, activo } = req.body;
    const imagen_url = req.file ? `/uploads/productos/${req.file.filename}` : producto.imagen_url;
    await producto.update({ nombre, descripcion, precio, precio_costo, stock, stock_minimo, categoria, imagen_url, activo: activo === 'true' });
    req.flash('exito', 'Producto actualizado');
    res.redirect('/productos');
  } catch (err) { console.error(err); req.flash('error', 'Error al actualizar'); res.redirect('/productos'); }
};

// DELETE /productos/:id
exports.eliminar = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) { req.flash('error', 'Producto no encontrado'); return res.redirect('/productos'); }
    await producto.update({ activo: false });
    req.flash('exito', 'Producto eliminado');
    res.redirect('/productos');
  } catch (err) { console.error(err); req.flash('error', 'Error al eliminar'); res.redirect('/productos'); }
};
