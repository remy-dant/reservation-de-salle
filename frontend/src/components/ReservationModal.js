import React, { useState } from 'react';
import { createReservation } from '../services/api';
import { formatDateFr } from '../utils/dateUtils';
import './Modal.css';

const ReservationModal = ({ slot, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        object: '',
        startTime: slot.startTime,
        endTime: slot.endTime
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
            await createReservation(
                slot.date,
                formData.startTime,
                formData.endTime,
                formData.object
            );
            onSuccess();
        } catch (err) {
            console.error('Erreur lors de la création:', err);
            setError(err.response?.data?.message || 'Erreur lors de la réservation');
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
                    <h2>Nouvelle Réservation</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    <div className="info-section">
                        <p><strong>Date:</strong> {formatDateFr(slot.date)}</p>
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit}>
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
                                {loading ? 'Réservation...' : 'Réserver'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ReservationModal;
