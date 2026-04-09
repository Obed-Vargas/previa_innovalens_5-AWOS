const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/ventaController');

router.get('/carrito',              ctrl.verCarrito);
router.post('/carrito/agregar',     ctrl.agregarAlCarrito);
router.delete('/carrito/:id',       ctrl.eliminarDelCarrito);
router.post('/checkout',            ctrl.checkout);
router.get('/confirmacion/:id',     ctrl.confirmacion);

module.exports = router;
