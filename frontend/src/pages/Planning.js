import React, { useState, useEffect } from 'react';
import { getWeekPlanning } from '../services/api';
import { getMonday, getFriday, formatDate, formatDateFr, addDays } from '../utils/dateUtils';
import ReservationModal from '../components/ReservationModal';
import './Planning.css';

const Planning = () => {
    const [planning, setPlanning] = useState(null);
    const [currentWeek, setCurrentWeek] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadPlanning();
    }, [currentWeek]);

    const loadPlanning = async () => {
        try {
            setLoading(true);
            setError('');

            const monday = getMonday(currentWeek);
            const friday = getFriday(currentWeek);

            const data = await getWeekPlanning(formatDate(monday), formatDate(friday));
            setPlanning(data);
            setLoading(false);
        } catch (err) {
            console.error('Erreur lors du chargement du planning:', err);
            setError('Impossible de charger le planning');
            setLoading(false);
        }
    };

    const handlePreviousWeek = () => {
        setCurrentWeek(prev => {
            const target = addDays(prev, -7);
            const friday = getFriday(target);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // Empêcher de revenir sur une semaine entièrement passée
            if (friday < today) {
                setError('Impossible de consulter une semaine entièrement passée');
                return prev;
            }

            setError('');
            return target;
        });
    };

    const handleNextWeek = () => {
        setCurrentWeek(prev => addDays(prev, 7));
    };

    const handleThisWeek = () => {
        setCurrentWeek(new Date());
    };

    const handleSlotClick = (day, hour) => {
        // Vérifier si le créneau est disponible
        const hourData = day.hours.find(h => h.time === hour);
        // Empêcher réservation des créneaux passés
        const slotDateTime = new Date(`${day.date}T${hour}:00`);
        if (slotDateTime < new Date()) {
            return;
        }

        if (hourData.available) {
            setSelectedSlot({
                date: day.date,
                startTime: hour,
                endTime: addOneHour(hour)
            });
            setShowModal(true);
        } else if (hourData.reservation) {
            // Afficher les détails de la réservation
            alert(`Réservé par: ${hourData.reservation.user.email}\nObjet: ${hourData.reservation.object}\nHoraire: ${hourData.reservation.startTime} - ${hourData.reservation.endTime}`);
        }
    };

    const addOneHour = (time) => {
        const [hour, minute] = time.split(':');
        const newHour = (parseInt(hour) + 1).toString().padStart(2, '0');
        return `${newHour}:${minute}`;
    };

    const handleReservationSuccess = () => {
        setShowModal(false);
        loadPlanning();
    };

    if (loading) {
        return <div className="loading">Chargement du planning...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (!planning || !planning.planning) {
        return <div className="error-message">Aucune donnée de planning disponible</div>;
    }

    const monday = getMonday(currentWeek);
    const friday = getFriday(currentWeek);

    return (
        <div className="container">
            <div className="planning-container">
                <div className="planning-header">
                    <h1>Planning de la Semaine</h1>
                    <p className="planning-period">
                        {formatDateFr(monday)} - {formatDateFr(friday)}
                    </p>

                    <div className="planning-navigation">
                        <button onClick={handlePreviousWeek} className="btn btn-secondary">
                            ← Semaine précédente
                        </button>
                        <button onClick={handleThisWeek} className="btn btn-primary">
                            Cette semaine
                        </button>
                        <button onClick={handleNextWeek} className="btn btn-secondary">
                            Semaine suivante →
                        </button>
                    </div>
                </div>

                <div className="planning-legend">
                    <div className="legend-item">
                        <span className="legend-color available"></span>
                        <span>Disponible</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-color occupied"></span>
                        <span>Occupé</span>
                    </div>
                </div>

                <div className="planning-grid">
                    <div className="planning-table">
                        <table>
                            <thead>
                                <tr>
                                    <th className="time-column">Heure</th>
                                    {planning.planning.map((day) => (
                                        <th key={day.date}>
                                            {day.dayName}
                                            <br />
                                            <small>{formatDateFr(day.date)}</small>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {planning.planning[0]?.hours.map((hourSlot, hourIndex) => (
                                    <tr key={hourIndex}>
                                        <td className="time-cell">{hourSlot.time}</td>
                                        {planning.planning.map((day) => {
                                            const dayHour = day.hours[hourIndex];

                                            // Déterminer si le créneau est passé
                                            const slotDateTime = new Date(`${day.date}T${hourSlot.time}:00`);
                                            const now = new Date();
                                            const isPast = slotDateTime < now;

                                            const slotClass = isPast ? 'past' : (dayHour.available ? 'available' : 'occupied');

                                            return (
                                                <td
                                                    key={`${day.date}-${hourSlot.time}`}
                                                    className={`slot ${slotClass}`}
                                                    onClick={() => handleSlotClick(day, hourSlot.time)}
                                                    title={dayHour.available ? (isPast ? 'Créneau passé' : 'Cliquez pour réserver') : `${dayHour.reservation?.user.email} - ${dayHour.reservation?.object}`}
                                                >
                                                    {!dayHour.available && dayHour.reservation && (
                                                        <div className="reservation-info">
                                                            <div className="reservation-user">
                                                                {dayHour.reservation.user.nom || dayHour.reservation.user.email}
                                                            </div>
                                                            <div className="reservation-object">
                                                                {dayHour.reservation.object}
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showModal && selectedSlot && (
                <ReservationModal
                    slot={selectedSlot}
                    onClose={() => setShowModal(false)}
                    onSuccess={handleReservationSuccess}
                />
            )}


        </div>
    );
};

export default Planning;
