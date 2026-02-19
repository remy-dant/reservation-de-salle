import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
    const { isAuthenticated } = useAuth();

    return (
        <div className="home">
            <div className="home-hero">
                <h1>Système de Réservation de Salles</h1>
                <p>Gérez facilement vos réservations de salles de réunion</p>

                {!isAuthenticated ? (
                    <div className="home-actions">
                        <Link to="/register" className="btn btn-primary btn-large">
                            Créer un compte
                        </Link>
                        <Link to="/login" className="btn btn-secondary btn-large">
                            Se connecter
                        </Link>
                    </div>
                ) : (
                    <div className="home-actions">
                        <Link to="/planning" className="btn btn-primary btn-large">
                            Voir le Planning
                        </Link>
                        <Link to="/mes-reservations" className="btn btn-secondary btn-large">
                            Mes Réservations
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
