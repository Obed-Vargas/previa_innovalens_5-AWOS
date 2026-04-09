const express  = require('express');
const router   = express.Router();
const ctrl     = require('../controllers/expedienteController');
const { isAuthenticated } = require('../middlewares/auth');
const { soloOptometrista } = require('../middlewares/roles');

router.get('/',              isAuthenticated, soloOptometrista, ctrl.index);
router.get('/nuevo',         isAuthenticated, soloOptometrista, ctrl.nuevo);
router.post('/',             isAuthenticated, soloOptometrista, ctrl.crear);
router.get('/:id',           isAuthenticated, soloOptometrista, ctrl.detalle);
router.get('/:id/editar',    isAuthenticated, soloOptometrista, ctrl.editar);
router.put('/:id',           isAuthenticated, soloOptometrista, ctrl.actualizar);
router.delete('/:id',        isAuthenticated, soloOptometrista, ctrl.eliminar);

module.exports = router;
