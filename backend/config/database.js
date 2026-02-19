const mysql = require('mysql2');
require('dotenv').config();

// Créer un pool de connexions pour de meilleures performances
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Promisifier pour utiliser async/await
const promisePool = pool.promise();

// Fonction pour tester la connexion
const testConnection = async () => {
    try {
        const connection = await promisePool.getConnection();
        console.log('✅ Connexion à MySQL réussie');
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Erreur de connexion à MySQL:', error.message);
        return false;
    }
};

module.exports = { pool, promisePool, testConnection };
