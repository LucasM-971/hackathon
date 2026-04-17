const express = require('express')
const authRoutes = require('./authRoutes')
const adminRoutes = require('./adminRoutes')
const pageRoutes = require('./pageRoutes')
const parkingRoutes = require('./parkingRoutes')
const pageController = require('../Controllers/pageController')

const router = express.Router()

router.use(authRoutes)
router.use('/admin', adminRoutes)
router.use(pageRoutes)
router.use('/api', parkingRoutes)

router.use(pageController.notFound)

module.exports = router
