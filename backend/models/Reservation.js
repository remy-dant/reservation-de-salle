const { promisePool } = require('../config/database');

class Reservation {
    // Créer une nouvelle réservation
    static async create(userId, date, startTime, endTime, object) {
        const [result] = await promisePool.execute(
            'INSERT INTO reservations (user_id, date, start_time, end_time, object) VALUES (?, ?, ?, ?, ?)',
            [userId, date, startTime, endTime, object]
        );
        return result.insertId;
    }

    // Vérifier les conflits de réservation
    static async checkConflict(date, startTime, endTime, excludeId = null) {
        // Détecte tout chevauchement: start_time < endTime AND end_time > startTime
        let query = `
            SELECT id FROM reservations
            WHERE date = ?
            AND start_time < ?
            AND end_time > ?
        `;
        const params = [date, endTime, startTime];

        if (excludeId) {
            query += ' AND id != ?';
            params.push(excludeId);
        }

        const [rows] = await promisePool.execute(query, params);
        return rows.length > 0;
    }

    // Obtenir les réservations d'une semaine
    static async getWeekReservations(startDate, endDate) {
        // Retourner les dates/heures formatées en chaîne pour éviter les problèmes de fuseau horaire
        const [rows] = await promisePool.execute(
            `SELECT r.id, r.user_id, DATE_FORMAT(r.date, '%Y-%m-%d') as date, 
               TIME_FORMAT(r.start_time, '%H:%i:%s') as start_time, 
               TIME_FORMAT(r.end_time, '%H:%i:%s') as end_time, 
               r.object, r.created_at, r.updated_at,
               u.email, u.nom, u.prenom
       FROM reservations r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.date BETWEEN ? AND ? 
       ORDER BY r.date, r.start_time`,
            [startDate, endDate]
        );
        return rows;
    }

    // Obtenir une réservation par ID
    static async findById(id) {
        const [rows] = await promisePool.execute(
            `SELECT r.id, r.user_id, DATE_FORMAT(r.date, '%Y-%m-%d') as date, 
               TIME_FORMAT(r.start_time, '%H:%i:%s') as start_time, 
               TIME_FORMAT(r.end_time, '%H:%i:%s') as end_time, 
               r.object, r.created_at, r.updated_at,
               u.email, u.nom, u.prenom
       FROM reservations r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.id = ?`,
            [id]
        );
        return rows[0];
    }

    // Obtenir les réservations d'un utilisateur
    static async findByUserId(userId) {
        const [rows] = await promisePool.execute(
            `SELECT r.id, r.user_id, DATE_FORMAT(r.date, '%Y-%m-%d') as date, 
               TIME_FORMAT(r.start_time, '%H:%i:%s') as start_time, 
               TIME_FORMAT(r.end_time, '%H:%i:%s') as end_time, 
               r.object, r.created_at, r.updated_at
       FROM reservations r
       WHERE r.user_id = ?
       ORDER BY r.date DESC, r.start_time DESC`,
            [userId]
        );
        return rows;
    }

    // Mettre à jour une réservation
    static async update(id, updates) {
        const fields = [];
        const values = [];

        if (updates.date !== undefined) {
            fields.push('date = ?');
            values.push(updates.date);
        }
        if (updates.start_time !== undefined) {
            fields.push('start_time = ?');
            values.push(updates.start_time);
        }
        if (updates.end_time !== undefined) {
            fields.push('end_time = ?');
            values.push(updates.end_time);
        }
        if (updates.object !== undefined) {
            fields.push('object = ?');
            values.push(updates.object);
        }

        if (fields.length === 0) return 0;

        values.push(id);
        const [result] = await promisePool.execute(
            `UPDATE reservations SET ${fields.join(', ')} WHERE id = ?`,
            values
        );
        return result.affectedRows;
    }

    // Supprimer une réservation
    static async delete(id) {
        const [result] = await promisePool.execute(
            'DELETE FROM reservations WHERE id = ?',
            [id]
        );
        return result.affectedRows;
    }

    // Vérifier si l'utilisateur est propriétaire
    static async isOwner(id, userId) {
        const [rows] = await promisePool.execute(
            'SELECT user_id FROM reservations WHERE id = ?',
            [id]
        );
        return rows.length > 0 && rows[0].user_id === userId;
    }
}

module.exports = Reservation;
