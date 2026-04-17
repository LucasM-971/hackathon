const express = require('express')
const pageController = require('../Controllers/pageController')
const { requireAuth } = require('../middlewares/authMiddleware')
const historyController = require('../Controllers/historyController')
const settingsController = require('../Controllers/settingsController')

const router = express.Router()

router.get('/', pageController.home)
router.get('/profile', pageController.profile)
router.get('/settings', requireAuth, settingsController.showSettings)
router.post('/settings/profile', requireAuth, settingsController.updateProfile)
router.post('/settings/password', requireAuth, settingsController.updatePassword)
router.get('/history', requireAuth, historyController.history)

module.exports = router
