import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Créer une instance axios avec la configuration de base
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Intercepteur pour gérer les erreurs de réponse
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const login = (email, password) => {
    return api.post('/auth/login', { email, password });
};

export const register = (email, password, confirmPassword, nom, prenom) => {
    return api.post('/auth/register', { email, password, confirmPassword, nom, prenom });
};

export const getProfile = () => {
    return api.get('/auth/profile');
};

export const logout = () => {
    return api.post('/auth/logout');
};

// Planning API
export const getWeekPlanning = (startDate, endDate) => {
    return api.get('/planning/week', { params: { startDate, endDate } });
};

// Reservations API
export const createReservation = (date, start_time, end_time, object) => {
    return api.post('/reservations', { date, start_time, end_time, object });
};

export const getUserReservations = () => {
    return api.get('/reservations');
};

export const getReservationById = (id) => {
    return api.get(`/reservations/${id}`);
};

export const updateReservation = (id, updates) => {
    return api.put(`/reservations/${id}`, updates);
};

export const deleteReservation = (id) => {
    return api.delete(`/reservations/${id}`);
};

export default api;
