const express = require('express')
const parkingController = require('../Controllers/parkingController')
const { requireAuthApi } = require('../middlewares/authMiddleware')

const router = express.Router()

router.get('/vehicles', requireAuthApi, parkingController.getVehicles)
router.post('/parking', requireAuthApi, parkingController.startParking)
router.get('/parking/active', requireAuthApi, parkingController.getActiveParking)
router.patch('/parking/active/location', requireAuthApi, parkingController.updateActiveParkingLocation)
router.post('/parking/end', requireAuthApi, parkingController.endParking)

module.exports = router
