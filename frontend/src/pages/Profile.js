import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
    const { user } = useAuth();

    if (!user) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div className="container">
            <div className="profile-container">
                <h1>Mon Profil</h1>

                <div className="profile-card">
                    <div className="profile-icon">👤</div>

                    <div className="profile-info">
                        <div className="profile-field">
                            <label>Email</label>
                            <p>{user.email}</p>
                        </div>

                        {user.nom && (
                            <div className="profile-field">
                                <label>Nom</label>
                                <p>{user.nom}</p>
                            </div>
                        )}

                        {user.prenom && (
                            <div className="profile-field">
                                <label>Prénom</label>
                                <p>{user.prenom}</p>
                            </div>
                        )}

                        <div className="profile-field">
                            <label>Membre depuis</label>
                            <p>{new Date(user.created_at).toLocaleDateString('fr-FR')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
