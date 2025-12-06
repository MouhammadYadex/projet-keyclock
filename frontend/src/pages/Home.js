import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import ApiService from '../services/api';
import { toast } from 'react-toastify';
import './Home.css';

/**
 * Page d'accueil avec démonstration de l'API publique
 */
const Home = () => {
  const { isAuthenticated, user, login } = useAuth();
  const [publicData, setPublicData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPublicData();
  }, []);

  const loadPublicData = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getPublic();
      setPublicData(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des données publiques');
      console.error('Error loading public data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1 className="hero-title">
          🔐 Démo Keycloak Authentication
        </h1>
        <p className="hero-subtitle">
          Système d'authentification et d'autorisation professionnel avec Keycloak
        </p>
        
        {!isAuthenticated ? (
          <div className="hero-actions">
            <button onClick={login} className="btn btn-primary btn-large">
              Se Connecter
            </button>
            <p className="hero-hint">
              Utilisez les identifiants de test fournis dans la documentation
            </p>
          </div>
        ) : (
          <div className="welcome-card">
            <h2>Bienvenue, {user?.firstName || user?.username} ! 👋</h2>
            <p>Vous êtes connecté avec succès.</p>
            <div className="user-badges">
              {user?.roles.map(role => (
                <span key={role} className={`badge badge-${role}`}>
                  {role}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="features-section">
        <h2 className="section-title">✨ Fonctionnalités Implémentées</h2>
        
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔑</div>
            <h3>Authentification JWT</h3>
            <p>Tokens sécurisés avec signature RSA256 et validation complète</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Gestion des Rôles</h3>
            <p>Contrôle d'accès basé sur les rôles (RBAC) avec admin, user et moderator</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🔄</div>
            <h3>Rafraîchissement Auto</h3>
            <p>Renouvellement automatique des tokens avant expiration</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h3>Routes Protégées</h3>
            <p>Protection des routes frontend et endpoints backend</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>API Sécurisée</h3>
            <p>Intercepteurs Axios pour injection automatique des tokens</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>Interface Moderne</h3>
            <p>Design responsive et professionnel avec React</p>
          </div>
        </div>
      </div>

      <div className="api-test-section">
        <h2 className="section-title">🧪 Test API Public</h2>
        
        <div className="api-test-card">
          <div className="api-test-header">
            <h3>GET /api/public</h3>
            <button 
              onClick={loadPublicData} 
              className="btn btn-secondary btn-small"
              disabled={loading}
            >
              {loading ? '⏳ Chargement...' : '🔄 Recharger'}
            </button>
          </div>
          
          {publicData && (
            <div className="api-response">
              <pre>{JSON.stringify(publicData, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>

      <div className="credentials-section">
        <h2 className="section-title">🔐 Identifiants de Test</h2>
        
        <div className="credentials-grid">
          <div className="credential-card">
            <h3>👑 Administrateur</h3>
            <div className="credential-info">
              <p><strong>Username:</strong> admin_user</p>
              <p><strong>Password:</strong> admin123</p>
              <span className="badge badge-admin">admin</span>
            </div>
          </div>
          
          <div className="credential-card">
            <h3>👤 Utilisateur</h3>
            <div className="credential-info">
              <p><strong>Username:</strong> regular_user</p>
              <p><strong>Password:</strong> user123</p>
              <span className="badge badge-user">user</span>
            </div>
          </div>
          
          <div className="credential-card">
            <h3>🛡️ Modérateur</h3>
            <div className="credential-info">
              <p><strong>Username:</strong> mod_user</p>
              <p><strong>Password:</strong> mod123</p>
              <span className="badge badge-moderator">moderator</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tech-stack-section">
        <h2 className="section-title">🛠️ Stack Technique</h2>
        
        <div className="tech-stack-grid">
          <div className="tech-item">
            <strong>Frontend:</strong> React 18 + React Router
          </div>
          <div className="tech-item">
            <strong>Backend:</strong> Express.js + Node.js
          </div>
          <div className="tech-item">
            <strong>Auth:</strong> Keycloak 22 + JWT
          </div>
          <div className="tech-item">
            <strong>Database:</strong> PostgreSQL 15
          </div>
          <div className="tech-item">
            <strong>Containerization:</strong> Docker + Docker Compose
          </div>
          <div className="tech-item">
            <strong>Security:</strong> CORS, Helmet, Rate Limiting
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
