const express = require('express')
const adminController = require('../Controllers/adminController')
const adminVehicleController = require('../Controllers/adminVehicleController')
const { requireAdmin } = require('../middlewares/authMiddleware')

const router = express.Router()

router.get('/dashboard', requireAdmin, adminController.dashboard)
router.get('/active-sessions-map', requireAdmin, adminController.activeSessionsMap)
router.post('/users/:id', requireAdmin, adminController.updateUser)
router.post('/users/:id/delete', requireAdmin, adminController.deleteUser)
router.get('/vehicles', requireAdmin, adminVehicleController.listVehiclesPage)
router.post('/vehicles', requireAdmin, adminVehicleController.createVehicle)
router.post('/vehicles/:id', requireAdmin, adminVehicleController.updateVehicle)
router.post('/vehicles/:id/delete', requireAdmin, adminVehicleController.deleteVehicle)

module.exports = router
