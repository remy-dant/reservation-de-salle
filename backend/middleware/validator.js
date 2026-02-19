const { body, validationResult } = require('express-validator');

// Middleware pour gérer les erreurs de validation
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array()
        });
    }
    next();
};

// Validations pour l'inscription
const validateRegister = [
    body('email')
        .isEmail()
        .withMessage('Email invalide')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Le mot de passe doit contenir au moins 8 caractères')
        .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),
    body('confirmPassword')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Les mots de passe ne correspondent pas'),
    handleValidationErrors
];

// Validations pour la connexion
const validateLogin = [
    body('email')
        .isEmail()
        .withMessage('Email invalide')
        .normalizeEmail(),
    body('password')
        .notEmpty()
        .withMessage('Le mot de passe est requis'),
    handleValidationErrors
];

// Validations pour les réservations
const validateReservation = [
    body('date')
        .isDate()
        .withMessage('Date invalide'),
    body('start_time')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
        .withMessage('Heure de début invalide (format HH:MM)'),
    body('end_time')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
        .withMessage('Heure de fin invalide (format HH:MM)'),
    body('object')
        .trim()
        .notEmpty()
        .withMessage('L\'objet de la réunion est requis')
        .isLength({ max: 255 })
        .withMessage('L\'objet ne peut pas dépasser 255 caractères'),
    handleValidationErrors
];

module.exports = {
    validateRegister,
    validateLogin,
    validateReservation
};
