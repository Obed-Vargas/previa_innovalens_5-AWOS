const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/productoController');
const { isAuthenticated } = require('../middlewares/auth');
const { soloMostrador } = require('../middlewares/roles');

router.get('/',           isAuthenticated, soloMostrador, ctrl.index);
router.get('/nuevo',      isAuthenticated, soloMostrador, ctrl.nuevo);
router.post('/',          isAuthenticated, soloMostrador, ctrl.upload.single('imagen'), ctrl.crear);
router.get('/:id/editar', isAuthenticated, soloMostrador, ctrl.editar);
router.put('/:id',        isAuthenticated, soloMostrador, ctrl.upload.single('imagen'), ctrl.actualizar);
router.delete('/:id',     isAuthenticated, soloMostrador, ctrl.eliminar);

module.exports = router;
