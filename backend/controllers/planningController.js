const Reservation = require('../models/Reservation');

// US-02: Obtenir le planning de la semaine
const getWeekPlanning = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        // Valider les dates
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: 'Les dates de début et de fin sont requises'
            });
        }

        // Récupérer les réservations de la semaine
        const reservations = await Reservation.getWeekReservations(startDate, endDate);

        // DEBUG: journaliser les réservations récupérées
        console.log(`Planning entre ${startDate} et ${endDate} - ${reservations.length} réservations trouvées`);
        if (reservations.length > 0) {
            console.log(reservations.map(r => ({ id: r.id, date: r.date, start_time: r.start_time, end_time: r.end_time, object: r.object, user_id: r.user_id })));
        }

        // Générer le planning (lundi au vendredi, 8h-18h)
        const planning = generateWeekPlanning(startDate, endDate, reservations);

        res.json({
            success: true,
            planning,
            reservations
        });
    } catch (error) {
        console.error('Erreur lors de la récupération du planning:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// Fonction helper pour générer la structure du planning
const generateWeekPlanning = (startDate, endDate, reservations) => {
    const days = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Horaires de travail (8h-19h -> créneaux 08:00 .. 18:00)
    const workHours = [];
    for (let hour = 8; hour < 19; hour++) {
        workHours.push(`${hour.toString().padStart(2, '0')}:00`);
    }

    // Générer les jours
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dayOfWeek = d.getDay();
        // Ignorer samedi (6) et dimanche (0)
        if (dayOfWeek === 0 || dayOfWeek === 6) continue;

        const dateStr = d.toISOString().split('T')[0];
        const dayReservations = reservations.filter(r => {
            // Préférer comparer la chaîne 'YYYY-MM-DD' renvoyée par la base
            if (typeof r.date === 'string') {
                return r.date.substring(0, 10) === dateStr;
            }

            if (r.date instanceof Date) {
                return r.date.toISOString().split('T')[0] === dateStr;
            }

            // Dernier recours : convertir en chaîne et extraire
            return String(r.date).substring(0, 10) === dateStr;
        });

        days.push({
            date: dateStr,
            dayName: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][dayOfWeek],
            hours: workHours.map(hour => {
                const reservation = dayReservations.find(r => {
                    const startTime = r.start_time.substring(0, 5);
                    const endTime = r.end_time.substring(0, 5);
                    return hour >= startTime && hour < endTime;
                });

                return {
                    time: hour,
                    available: !reservation,
                    reservation: reservation ? {
                        id: reservation.id,
                        user: {
                            email: reservation.email,
                            nom: reservation.nom,
                            prenom: reservation.prenom
                        },
                        object: reservation.object,
                        startTime: reservation.start_time.substring(0, 5),
                        endTime: reservation.end_time.substring(0, 5)
                    } : null
                };
            })
        });
    }

    return days;
};

module.exports = {
    getWeekPlanning
};
