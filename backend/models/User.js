const { promisePool } = require('../config/database');
const bcrypt = require('bcrypt');

class User {
    // Créer un nouvel utilisateur
    static async create(email, password, nom = null, prenom = null) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await promisePool.execute(
            'INSERT INTO users (email, password, nom, prenom) VALUES (?, ?, ?, ?)',
            [email, hashedPassword, nom, prenom]
        );
        return result.insertId;
    }

    // Trouver un utilisateur par email
    static async findByEmail(email) {
        const [rows] = await promisePool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        return rows[0];
    }

    // Trouver un utilisateur par ID
    static async findById(id) {
        const [rows] = await promisePool.execute(
            'SELECT id, email, nom, prenom, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0];
    }

    // Vérifier le mot de passe
    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    // Vérifier si un email existe
    static async emailExists(email) {
        const [rows] = await promisePool.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );
        return rows.length > 0;
    }

    // Mettre à jour le profil
    static async updateProfile(id, updates) {
        const fields = [];
        const values = [];

        if (updates.nom !== undefined) {
            fields.push('nom = ?');
            values.push(updates.nom);
        }
        if (updates.prenom !== undefined) {
            fields.push('prenom = ?');
            values.push(updates.prenom);
        }

        if (fields.length === 0) return;

        values.push(id);
        const [result] = await promisePool.execute(
            `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
            values
        );
        return result.affectedRows;
    }
}

module.exports = User;
