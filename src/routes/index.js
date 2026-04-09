const express  = require('express');
const router   = express.Router();
const { Producto, Carrito } = require('../models');
const { Op } = require('sequelize');

// Tienda pública — cualquiera puede ver
router.get('/', async (req, res) => {
  try {
    const { q, cat } = req.query;
    const where = { activo: true };
    if (q)   where.nombre = { [Op.like]: `%${q}%` };
    if (cat) where.categoria = cat;
    const productos = await Producto.findAll({ where, order: [['createdAt','DESC']] });

    // Contar items en carrito
    const carritoWhere = req.user ? { usuario_id: req.user.id } : { session_id: req.session.id };
    const carritoCount = await Carrito.count({ where: carritoWhere });

    res.render('index', { titulo: 'Innovalens — Óptica Xicotepec', productos, q: q||'', cat: cat||'', carritoCount });
  } catch (err) { console.error(err); res.render('index', { titulo: 'Innovalens', productos: [], q:'', cat:'', carritoCount:0 }); }
});

module.exports = router;
