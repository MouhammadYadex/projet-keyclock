import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import ApiService from '../services/api';
import { toast } from 'react-toastify';
import './Profile.css';

/**
 * Page de profil utilisateur
 */
const Profile = () => {
  const { user, getAccountUrl, isInitialized, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [roles, setRoles] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: ''
  });

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      loadProfile();
      loadRoles();
    }
  }, [isInitialized, isAuthenticated]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getUserProfile();
      setProfile(data.profile);
      setFormData({
        firstName: data.profile.firstName || '',
        lastName: data.profile.lastName || ''
      });
    } catch (error) {
      toast.error('Erreur lors du chargement du profil');
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const data = await ApiService.getRoles();
      setRoles(data);
    } catch (error) {
      console.error('Error loading roles:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = await ApiService.updateUserProfile(formData);
      setProfile(data.profile);
      setEditing(false);
      toast.success('Profil mis à jour avec succès');
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du profil');
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const openKeycloakAccount = () => {
    const accountUrl = getAccountUrl();
    if (accountUrl) {
      window.open(accountUrl, '_blank');
    }
  };

  if (loading && !profile) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement du profil...</p>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>👤 Mon Profil</h1>
        <p>Gérez vos informations personnelles et vos préférences</p>
      </div>

      <div className="profile-grid">
        {/* Carte Informations Personnelles */}
        <div className="profile-card main-info-card">
          <div className="card-header">
            <h2>📋 Informations Personnelles</h2>
            {!editing && (
              <button 
                onClick={() => setEditing(true)}
                className="btn btn-secondary btn-small"
              >
                ✏️ Modifier
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-group">
                <label htmlFor="firstName">Prénom</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label htmlFor="lastName">Nom</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div className="form-actions">
                <button 
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          ) : (
            <div className="info-display">
              <div className="info-row">
                <span className="info-label">Nom d'utilisateur:</span>
                <span className="info-value">{profile?.username}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">{profile?.email}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Prénom:</span>
                <span className="info-value">{profile?.firstName || 'Non défini'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Nom:</span>
                <span className="info-value">{profile?.lastName || 'Non défini'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">ID Utilisateur:</span>
                <span className="info-value code">{profile?.id}</span>
              </div>
            </div>
          )}
        </div>

        {/* Carte Rôles et Permissions */}
        <div className="profile-card roles-card">
          <h2>🔐 Rôles et Permissions</h2>
          
          <div className="roles-section">
            <h3>Rôles Attribués</h3>
            <div className="roles-list">
              {profile?.roles?.map(role => (
                <span key={role} className={`badge badge-${role}`}>
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="roles-section">
            <h3>Rôles Effectifs</h3>
            <div className="roles-list">
              {profile?.effectiveRoles?.map(role => (
                <span key={role} className="badge badge-secondary">
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="permissions-section">
            <h3>Permissions</h3>
            <div className="permissions-list">
              {profile?.permissions?.map((permission, index) => (
                <div key={index} className="permission-item">
                  <span className="permission-icon"></span>
                  <span className="permission-name">{permission}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Carte Statut */}
        <div className="profile-card status-card">
          <h2>📊 Statut</h2>
          
          <div className="status-items">
            <div className="status-item">
              <span className="status-icon">👑</span>
              <div className="status-content">
                <div className="status-label">Administrateur</div>
                <div className={`status-badge ${profile?.isAdmin ? 'active' : 'inactive'}`}>
                  {profile?.isAdmin ? 'Oui' : 'Non'}
                </div>
              </div>
            </div>

            <div className="status-item">
              <span className="status-icon">🛡️</span>
              <div className="status-content">
                <div className="status-label">Modérateur</div>
                <div className={`status-badge ${profile?.isModerator ? 'active' : 'inactive'}`}>
                  {profile?.isModerator ? 'Oui' : 'Non'}
                </div>
              </div>
            </div>

            <div className="status-item">
              <span className="status-icon">✓</span>
              <div className="status-content">
                <div className="status-label">Email Vérifié</div>
                <div className={`status-badge ${user?.emailVerified ? 'active' : 'inactive'}`}>
                  {user?.emailVerified ? 'Oui' : 'Non'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Carte Actions */}
        <div className="profile-card actions-card">
          <h2>⚙️ Actions</h2>
          
          <div className="actions-list">
            <button 
              onClick={openKeycloakAccount}
              className="action-button"
            >
              <span className="action-icon">🔑</span>
              <div className="action-content">
                <div className="action-title">Compte Keycloak</div>
                <div className="action-description">Gérer le compte complet</div>
              </div>
              <span className="action-arrow">→</span>
            </button>

            <button 
              onClick={loadProfile}
              className="action-button"
              disabled={loading}
            >
              <span className="action-icon">🔄</span>
              <div className="action-content">
                <div className="action-title">Rafraîchir</div>
                <div className="action-description">Recharger les données</div>
              </div>
              <span className="action-arrow">→</span>
            </button>
          </div>
        </div>

        {/* Carte Détails Techniques */}
        {roles && (
          <div className="profile-card technical-card">
            <h2>🔧 Détails Techniques</h2>
            
            <div className="technical-info">
              <h3>Hiérarchie des Rôles</h3>
              <pre className="code-block">
                {JSON.stringify(roles.roleHierarchy, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
