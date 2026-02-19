const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { validateRegister, validateLogin } = require('../middleware/validator');

// POST /api/auth/register - Inscription
router.post('/register', validateRegister, authController.register);

// POST /api/auth/login - Connexion
router.post('/login', validateLogin, authController.login);

// GET /api/auth/profile - Profil utilisateur (protégé)
router.get('/profile', authenticateToken, authController.getProfile);

// POST /api/auth/logout - Déconnexion
router.post('/logout', authController.logout);

module.exports = router;
