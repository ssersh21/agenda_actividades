const express = require('express');
const controller = require('../controllers/actividadesController');

const router = express.Router();

router.get('/', controller.listar);
router.post('/', controller.registrar);
router.delete('/:id', controller.borrar);

module.exports = router;
