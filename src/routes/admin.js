const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/adminController');
const { isAuthenticated } = require('../middlewares/auth');
const { soloAdmin } = require('../middlewares/roles');

router.get('/',                    isAuthenticated, soloAdmin, ctrl.dashboard);
router.get('/usuarios',            isAuthenticated, soloAdmin, ctrl.usuarios);
router.put('/usuarios/:id',        isAuthenticated, soloAdmin, ctrl.actualizarUsuario);
router.delete('/usuarios/:id',     isAuthenticated, soloAdmin, ctrl.eliminarUsuario);
router.get('/reportes',            isAuthenticated, soloAdmin, ctrl.reportes);
router.post('/usuarios',           isAuthenticated, soloAdmin, ctrl.postNuevoUsuario);

module.exports = router;
