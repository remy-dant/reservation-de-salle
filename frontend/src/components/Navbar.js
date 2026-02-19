import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    📅 Réservation de Salles
                </Link>

                <div className="navbar-menu">
                    {isAuthenticated ? (
                        <>
                            <Link to="/planning" className="navbar-link">Planning</Link>
                            <Link to="/mes-reservations" className="navbar-link">Mes Réservations</Link>
                            <Link to="/profile" className="navbar-link">Profil</Link>
                            <button onClick={handleLogout} className="navbar-link navbar-logout">
                                Déconnexion
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="navbar-link">Connexion</Link>
                            <Link to="/register" className="navbar-link navbar-register">
                                S'inscrire
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
