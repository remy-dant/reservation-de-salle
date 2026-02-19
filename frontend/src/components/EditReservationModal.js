import React, { useState } from 'react';
import { updateReservation } from '../services/api';
import { formatDate, formatDateFr } from '../utils/dateUtils';
import './Modal.css';

const EditReservationModal = ({ reservation, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        date: formatDate(reservation.date),
        startTime: reservation.start_time.substring(0, 5),
        endTime: reservation.end_time.substring(0, 5),
        object: reservation.object
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Valider la durée minimale
        const duration = calculateDuration(formData.startTime, formData.endTime);
        if (duration < 60) {
            setError('La durée minimale de réservation est d\'1 heure');
            return;
        }

        setLoading(true);

        try {
            await updateReservation(reservation.id, {
                date: formData.date,
                start_time: formData.startTime,
                end_time: formData.endTime,
                object: formData.object
            });
            onSuccess();
        } catch (err) {
            console.error('Erreur lors de la modification:', err);
            setError(err.response?.data?.message || 'Erreur lors de la modification');
        } finally {
            setLoading(false);
        }
    };

    const calculateDuration = (start, end) => {
        const [startHour, startMin] = start.split(':').map(Number);
        const [endHour, endMin] = end.split(':').map(Number);
        return (endHour * 60 + endMin) - (startHour * 60 + startMin);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Modifier la Réservation</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="date">Date *</label>
                            <input
                                type="date"
                                id="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="startTime">Heure de début *</label>
                            <input
                                type="time"
                                id="startTime"
                                name="startTime"
                                value={formData.startTime}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="endTime">Heure de fin *</label>
                            <input
                                type="time"
                                id="endTime"
                                name="endTime"
                                value={formData.endTime}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="object">Objet de la réunion *</label>
                            <textarea
                                id="object"
                                name="object"
                                value={formData.object}
                                onChange={handleChange}
                                placeholder="Ex: Réunion d'équipe"
                                rows="3"
                                required
                                maxLength="255"
                            />
                            <small>{formData.object.length}/255 caractères</small>
                        </div>

                        <div className="modal-actions">
                            <button type="button" onClick={onClose} className="btn btn-secondary">
                                Annuler
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Modification...' : 'Modifier'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditReservationModal;
