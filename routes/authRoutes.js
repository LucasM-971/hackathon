const express = require('express')
const authController = require('../Controllers/authController')

const router = express.Router()

router.get('/login', authController.showLogin)
router.get('/signup', authController.showSignup)
router.post('/signup', authController.signup)
router.post('/login', authController.login)
router.get('/logout', authController.logout)

module.exports = router
