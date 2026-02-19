const jwt = require('jsonwebtoken');

// Middleware pour vérifier l'authentification JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Accès refusé. Token manquant.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Ajoute les infos utilisateur à la requête
        next();
    } catch (error) {
        return res.status(403).json({
            success: false,
            message: 'Token invalide ou expiré.'
        });
    }
};

module.exports = { authenticateToken };
