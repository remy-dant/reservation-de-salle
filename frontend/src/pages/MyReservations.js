import React, { useState, useEffect } from 'react';
import { getUserReservations, deleteReservation } from '../services/api';
import { formatDateFr } from '../utils/dateUtils';
import EditReservationModal from '../components/EditReservationModal';
import './MyReservations.css';

const MyReservations = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingReservation, setEditingReservation] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);

    useEffect(() => {
        loadReservations();
    }, []);

    const loadReservations = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await getUserReservations();
            setReservations(data.reservations);
            setLoading(false);
        } catch (err) {
            console.error('Erreur lors du chargement des réservations:', err);
            setError('Impossible de charger vos réservations');
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
            return;
        }

        try {
            await deleteReservation(id);
            loadReservations();
        } catch (err) {
            console.error('Erreur lors de l\'annulation:', err);
            alert('Impossible d\'annuler la réservation');
        }
    };

    const handleEdit = (reservation) => {
        setEditingReservation(reservation);
        setShowEditModal(true);
    };

    const handleEditSuccess = () => {
        setShowEditModal(false);
        loadReservations();
    };

    if (loading) {
        return <div className="loading">Chargement de vos réservations...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    return (
        <div className="container">
            <div className="reservations-container">
                <h1>Mes Réservations</h1>

                {reservations.length === 0 ? (
                    <div className="no-reservations">
                        <p>Vous n'avez aucune réservation pour le moment.</p>
                        <a href="/planning" className="btn btn-primary">
                            Voir le planning
                        </a>
                    </div>
                ) : (
                    <div className="reservations-grid">
                        {reservations.map((reservation) => {
                            const reservationDate = new Date(reservation.date);
                            const isPast = reservationDate < new Date().setHours(0, 0, 0, 0);

                            return (
                                <div key={reservation.id} className={`reservation-card ${isPast ? 'past' : ''}`}>
                                    <div className="reservation-header">
                                        <h3>{reservation.object}</h3>
                                        {isPast && <span className="past-badge">Passée</span>}
                                    </div>

                                    <div className="reservation-details">
                                        <div className="detail-row">
                                            <span className="detail-label">📅 Date:</span>
                                            <span>{formatDateFr(reservation.date)}</span>
                                        </div>

                                        <div className="detail-row">
                                            <span className="detail-label">🕐 Horaire:</span>
                                            <span>
                                                {reservation.start_time.substring(0, 5)} - {reservation.end_time.substring(0, 5)}
                                            </span>
                                        </div>

                                        <div className="detail-row">
                                            <span className="detail-label">⏱️ Durée:</span>
                                            <span>
                                                {calculateDuration(reservation.start_time, reservation.end_time)}
                                            </span>
                                        </div>
                                    </div>

                                    {!isPast && (
                                        <div className="reservation-actions">
                                            <button
                                                onClick={() => handleEdit(reservation)}
                                                className="btn btn-secondary btn-sm"
                                            >
                                                Modifier
                                            </button>
                                            <button
                                                onClick={() => handleDelete(reservation.id)}
                                                className="btn btn-danger btn-sm"
                                            >
                                                Annuler
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {showEditModal && editingReservation && (
                <EditReservationModal
                    reservation={editingReservation}
                    onClose={() => setShowEditModal(false)}
                    onSuccess={handleEditSuccess}
                />
            )}
        </div>
    );
};

const calculateDuration = (startTime, endTime) => {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const duration = endMinutes - startMinutes;

    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;

    if (minutes === 0) {
        return `${hours}h`;
    }
    return `${hours}h${minutes}`;
};

export default MyReservations;
