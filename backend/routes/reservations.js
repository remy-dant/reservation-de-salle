const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { authenticateToken } = require('../middleware/auth');
const { validateReservation } = require('../middleware/validator');

// POST /api/reservations - Créer une réservation
router.post('/', authenticateToken, validateReservation, reservationController.createReservation);

// GET /api/reservations - Obtenir les réservations de l'utilisateur
router.get('/', authenticateToken, reservationController.getUserReservations);

// GET /api/reservations/:id - Obtenir une réservation par ID
router.get('/:id', authenticateToken, reservationController.getReservationById);

// PUT /api/reservations/:id - Modifier une réservation
router.put('/:id', authenticateToken, reservationController.updateReservation);

// DELETE /api/reservations/:id - Supprimer une réservation
router.delete('/:id', authenticateToken, reservationController.deleteReservation);

module.exports = router;
