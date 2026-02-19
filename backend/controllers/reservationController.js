const Reservation = require('../models/Reservation');

// Vérifier la durée minimale (1 heure)
const validateDuration = (startTime, endTime) => {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    return (endMinutes - startMinutes) >= 60;
};

// US-03.1 & US-03.2: Créer une réservation
const createReservation = async (req, res) => {
    try {
        const { date, start_time, end_time, object } = req.body;
        const userId = req.user.id;

        // Vérifier que la date est future ou aujourd'hui
        const reservationDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (reservationDate < today) {
            return res.status(400).json({
                success: false,
                message: 'Impossible de réserver dans le passé'
            });
        }

        // Vérifier la durée minimale
        if (!validateDuration(start_time, end_time)) {
            return res.status(400).json({
                success: false,
                message: 'La durée minimale de réservation est d\'1 heure'
            });
        }

        // Vérifier les conflits
        const hasConflict = await Reservation.checkConflict(date, start_time, end_time);
        if (hasConflict) {
            return res.status(409).json({
                success: false,
                message: 'Ce créneau est déjà réservé'
            });
        }

        // Créer la réservation
        const reservationId = await Reservation.create(userId, date, start_time, end_time, object);

        res.status(201).json({
            success: true,
            message: 'Réservation créée avec succès',
            reservationId
        });
    } catch (error) {
        console.error('Erreur lors de la création de la réservation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// Obtenir les réservations d'un utilisateur
const getUserReservations = async (req, res) => {
    try {
        const userId = req.user.id;
        const reservations = await Reservation.findByUserId(userId);

        res.json({
            success: true,
            reservations
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des réservations:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// Obtenir une réservation par ID
const getReservationById = async (req, res) => {
    try {
        const { id } = req.params;
        const reservation = await Reservation.findById(id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: 'Réservation non trouvée'
            });
        }

        res.json({
            success: true,
            reservation
        });
    } catch (error) {
        console.error('Erreur lors de la récupération de la réservation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// US-03.3: Modifier une réservation
const updateReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, start_time, end_time, object } = req.body;
        const userId = req.user.id;

        // Vérifier que l'utilisateur est propriétaire
        const isOwner = await Reservation.isOwner(id, userId);
        if (!isOwner) {
            return res.status(403).json({
                success: false,
                message: 'Vous ne pouvez modifier que vos propres réservations'
            });
        }

        // Si les horaires changent, vérifier la durée et les conflits
        if (start_time && end_time) {
            if (!validateDuration(start_time, end_time)) {
                return res.status(400).json({
                    success: false,
                    message: 'La durée minimale de réservation est d\'1 heure'
                });
            }

            const checkDate = date || (await Reservation.findById(id)).date;
            const hasConflict = await Reservation.checkConflict(checkDate, start_time, end_time, id);
            if (hasConflict) {
                return res.status(409).json({
                    success: false,
                    message: 'Ce créneau est déjà réservé'
                });
            }
        }

        // Mettre à jour
        const updates = {};
        if (date) updates.date = date;
        if (start_time) updates.start_time = start_time;
        if (end_time) updates.end_time = end_time;
        if (object) updates.object = object;

        await Reservation.update(id, updates);

        res.json({
            success: true,
            message: 'Réservation modifiée avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de la modification de la réservation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// US-03.4: Annuler une réservation
const deleteReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Vérifier que l'utilisateur est propriétaire
        const isOwner = await Reservation.isOwner(id, userId);
        if (!isOwner) {
            return res.status(403).json({
                success: false,
                message: 'Vous ne pouvez annuler que vos propres réservations'
            });
        }

        await Reservation.delete(id);

        res.json({
            success: true,
            message: 'Réservation annulée avec succès'
        });
    } catch (error) {
        console.error('Erreur lors de l\'annulation de la réservation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

module.exports = {
    createReservation,
    getUserReservations,
    getReservationById,
    updateReservation,
    deleteReservation
};
