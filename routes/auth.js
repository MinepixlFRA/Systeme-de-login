const express = require("express");
const authController = require('../controllers/auth');
const auth = require('../middleware/auth');
const router = express.Router();

router.post("/register", authController.register );

router.post('/login', authController.login);

router.get('/logout', auth.requireLogin, authController.logout);

module.exports = router;