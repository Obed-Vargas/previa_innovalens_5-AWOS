const express  = require('express');
const router   = express.Router();
const bcrypt   = require('bcryptjs');
const { isAuthenticated } = require('../middlewares/auth');
const { soloAdmin, soloOptometrista, soloMostrador } = require('../middlewares/roles');
const { Usuario, Expediente, Producto, Venta, DetalleVenta } = require('../models');
const { Op } = require('sequelize');

// GET /api/v1/health
router.get('/health', (req, res) => res.json({ status: 'ok', app: 'Innovalens', timestamp: new Date() }));

// ── USUARIOS ───────────────────────────────────────────────────────────────────
router.get('/usuarios',        isAuthenticated, soloAdmin, async (req, res) => {
  try { const data = await Usuario.findAll({ where: { activo: true }, attributes: { exclude: ['password_hash'] } }); res.json(data); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/usuarios/:id',    isAuthenticated, soloAdmin, async (req, res) => {
  try { const u = await Usuario.findByPk(req.params.id, { attributes: { exclude: ['password_hash'] } }); u ? res.json(u) : res.status(404).json({ error: 'No encontrado' }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/usuarios/:id',    isAuthenticated, soloAdmin, async (req, res) => {
  try { const u = await Usuario.findByPk(req.params.id); if (!u) return res.status(404).json({ error: 'No encontrado' }); await u.update(req.body); res.json(u); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.delete('/usuarios/:id', isAuthenticated, soloAdmin, async (req, res) => {
  try { await Usuario.update({ activo: false }, { where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ── EXPEDIENTES ────────────────────────────────────────────────────────────────
router.get('/expedientes',     isAuthenticated, soloOptometrista, async (req, res) => {
  try { const data = await Expediente.findAll({ where: { activo: true }, order: [['createdAt','DESC']] }); res.json(data); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/expedientes',    isAuthenticated, soloOptometrista, async (req, res) => {
  try { const exp = await Expediente.create({ ...req.body, optometrista_id: req.user.id }); res.status(201).json(exp); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
router.get('/expedientes/:id', isAuthenticated, soloOptometrista, async (req, res) => {
  try { const exp = await Expediente.findOne({ where: { id: req.params.id, activo: true } }); exp ? res.json(exp) : res.status(404).json({ error: 'No encontrado' }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/expedientes/:id', isAuthenticated, soloOptometrista, async (req, res) => {
  try { const exp = await Expediente.findByPk(req.params.id); if (!exp) return res.status(404).json({ error: 'No encontrado' }); await exp.update(req.body); res.json(exp); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
router.delete('/expedientes/:id', isAuthenticated, soloOptometrista, async (req, res) => {
  try { await Expediente.update({ activo: false }, { where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PRODUCTOS ──────────────────────────────────────────────────────────────────
router.get('/productos',     async (req, res) => {
  try { const data = await Producto.findAll({ where: { activo: true }, order: [['nombre','ASC']] }); res.json(data); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/productos',    isAuthenticated, soloMostrador, async (req, res) => {
  try { const p = await Producto.create({ ...req.body, mostrador_id: req.user.id }); res.status(201).json(p); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
router.get('/productos/:id', async (req, res) => {
  try { const p = await Producto.findOne({ where: { id: req.params.id, activo: true } }); p ? res.json(p) : res.status(404).json({ error: 'No encontrado' }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.put('/productos/:id',    isAuthenticated, soloMostrador, async (req, res) => {
  try { const p = await Producto.findByPk(req.params.id); if (!p) return res.status(404).json({ error: 'No encontrado' }); await p.update(req.body); res.json(p); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
router.delete('/productos/:id', isAuthenticated, soloMostrador, async (req, res) => {
  try { await Producto.update({ activo: false }, { where: { id: req.params.id } }); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ── VENTAS ─────────────────────────────────────────────────────────────────────
router.get('/ventas',     isAuthenticated, soloAdmin, async (req, res) => {
  try { const data = await Venta.findAll({ order: [['createdAt','DESC']], include: [{ model: DetalleVenta, as: 'detalles' }] }); res.json(data); }
  catch (e) { res.status(500).json({ error: e.message }); }
});
router.post('/ventas',    isAuthenticated, async (req, res) => {
  try { const v = await Venta.create({ ...req.body, usuario_id: req.user.id }); res.status(201).json(v); }
  catch (e) { res.status(400).json({ error: e.message }); }
});
router.get('/ventas/:id', isAuthenticated, async (req, res) => {
  try { const v = await Venta.findByPk(req.params.id, { include: [{ model: DetalleVenta, as: 'detalles', include: [{ model: Producto, as: 'producto' }] }] }); v ? res.json(v) : res.status(404).json({ error: 'No encontrado' }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ── ADMIN STATS ────────────────────────────────────────────────────────────────
router.get('/admin/estadisticas', isAuthenticated, soloAdmin, async (req, res) => {
  try {
    const [usuarios, expedientes, productos, ventas] = await Promise.all([
      Usuario.count({ where: { activo: true } }), Expediente.count({ where: { activo: true } }),
      Producto.count({ where: { activo: true } }), Venta.count({ where: { estado: 'completada' } })
    ]);
    res.json({ usuarios, expedientes, productos, ventas });
  } catch (e) { res.status(500).json({ error: e.message }); }
});
router.get('/admin/reportes', isAuthenticated, soloAdmin, async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const where = { estado: 'completada' };
    if (desde && hasta) where.createdAt = { [Op.between]: [new Date(desde), new Date(hasta)] };
    const ventas = await Venta.findAll({ where, include: [{ model: DetalleVenta, as: 'detalles' }] });
    const total = ventas.reduce((s,v) => s + parseFloat(v.total), 0);
    res.json({ ventas, totalGanancias: total, cantidad: ventas.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
