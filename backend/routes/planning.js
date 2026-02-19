const express = require('express');
const router = express.Router();
const planningController = require('../controllers/planningController');
const { authenticateToken } = require('../middleware/auth');

// GET /api/planning/week - Obtenir le planning de la semaine
router.get('/week', authenticateToken, planningController.getWeekPlanning);

module.exports = router;
