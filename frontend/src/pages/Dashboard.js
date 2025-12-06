import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import ApiService from '../services/api';
import { toast } from 'react-toastify';
import './Dashboard.css';

/**
 * Page Dashboard - Accessible aux utilisateurs authentifiés
 */
const Dashboard = () => {
  const { user, roles, isAdmin, isModerator, isInitialized, isAuthenticated } = useAuth();
  const [protectedData, setProtectedData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      loadProtectedData();
    }
  }, [isInitialized, isAuthenticated]);

  const loadProtectedData = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getProtected();
      setProtectedData(data);
      toast.success('Données protégées chargées avec succès');
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
      console.error('Error loading protected data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>📊 Dashboard</h1>
        <p>Bienvenue dans votre espace personnel</p>
      </div>

      <div className="dashboard-grid">
        {/* Carte informations utilisateur */}
        <div className="dashboard-card user-info-card">
          <h2>👤 Informations Utilisateur</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Nom d'utilisateur:</span>
              <span className="info-value">{user?.username}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email:</span>
              <span className="info-value">{user?.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Prénom:</span>
              <span className="info-value">{user?.firstName || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Nom:</span>
              <span className="info-value">{user?.lastName || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">ID Utilisateur:</span>
              <span className="info-value code">{user?.id}</span>
            </div>
          </div>
          
          <div className="roles-section">
            <h3>Rôles Attribués</h3>
            <div className="roles-list">
              {roles.map(role => (
                <span key={role} className={`badge badge-${role}`}>
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Carte capacités */}
        <div className="dashboard-card capabilities-card">
          <h2>🔐 Capacités</h2>
          <div className="capabilities-list">
            <div className="capability-item">
              <span className={`capability-icon ${true ? 'enabled' : 'disabled'}`}>
                ✓
              </span>
              <span>Accès au Dashboard</span>
            </div>
            <div className="capability-item">
              <span className={`capability-icon ${true ? 'enabled' : 'disabled'}`}>
                ✓
              </span>
              <span>Gestion du Profil</span>
            </div>
            <div className="capability-item">
              <span className={`capability-icon ${isModerator ? 'enabled' : 'disabled'}`}>
                {isModerator ? '✓' : '✗'}
              </span>
              <span>Accès Modérateur</span>
            </div>
            <div className="capability-item">
              <span className={`capability-icon ${isAdmin ? 'enabled' : 'disabled'}`}>
                {isAdmin ? '✓' : '✗'}
              </span>
              <span>Accès Administrateur</span>
            </div>
          </div>
        </div>

        {/* Carte statistiques */}
        <div className="dashboard-card stats-card">
          <h2>📈 Statistiques</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon">🎯</div>
              <div className="stat-content">
                <div className="stat-value">Active</div>
                <div className="stat-label">Session Status</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">⏱️</div>
              <div className="stat-content">
                <div className="stat-value">30m</div>
                <div className="stat-label">Session Idle</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">🔄</div>
              <div className="stat-content">
                <div className="stat-value">5m</div>
                <div className="stat-label">Token Refresh</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">🛡️</div>
              <div className="stat-content">
                <div className="stat-value">JWT</div>
                <div className="stat-label">Auth Method</div>
              </div>
            </div>
          </div>
        </div>

        {/* Carte test API */}
        <div className="dashboard-card api-test-card">
          <h2>🔬 Test API Protégée</h2>
          <p className="card-description">
            Cette API nécessite une authentification valide
          </p>
          
          <button 
            onClick={loadProtectedData}
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? '⏳ Chargement...' : '🔄 Tester l\'API'}
          </button>
          
          {protectedData && (
            <div className="api-response">
              <h3>Réponse:</h3>
              <pre>{JSON.stringify(protectedData, null, 2)}</pre>
            </div>
          )}
        </div>

        {/* Carte actions rapides */}
        <div className="dashboard-card actions-card">
          <h2>⚡ Actions Rapides</h2>
          <div className="actions-list">
            <a href="/profile" className="action-link">
              <span className="action-icon">👤</span>
              <span>Voir mon profil</span>
              <span className="action-arrow">→</span>
            </a>
            {isModerator && (
              <a href="/moderator" className="action-link">
                <span className="action-icon">🛡️</span>
                <span>Dashboard Modérateur</span>
                <span className="action-arrow">→</span>
              </a>
            )}
            {isAdmin && (
              <a href="/admin" className="action-link">
                <span className="action-icon">👑</span>
                <span>Panel Administrateur</span>
                <span className="action-arrow">→</span>
              </a>
            )}
          </div>
        </div>

        {/* Carte sécurité */}
        <div className="dashboard-card security-card">
          <h2>🔒 Sécurité</h2>
          <div className="security-items">
            <div className="security-item">
              <span className="security-label">Authentification:</span>
              <span className="security-badge success">Active</span>
            </div>
            <div className="security-item">
              <span className="security-label">Token JWT:</span>
              <span className="security-badge success">Valide</span>
            </div>
            <div className="security-item">
              <span className="security-label">Connexion sécurisée:</span>
              <span className="security-badge success">HTTPS Ready</span>
            </div>
            <div className="security-item">
              <span className="security-label">Vérification 2FA:</span>
              <span className="security-badge warning">Disponible</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
