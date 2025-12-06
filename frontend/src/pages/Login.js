import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';
import './Login.css';

/**
 * Page de connexion
 */
const Login = () => {
  const { isAuthenticated, login, isLoading } = useAuth();

  // Si déjà authentifié, rediriger vers le dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🔐 Connexion</h1>
          <p>Authentifiez-vous avec Keycloak</p>
        </div>

        <div className="login-content">
          <p className="login-description">
            Cliquez sur le bouton ci-dessous pour vous connecter via Keycloak.
            Vous serez redirigé vers la page de connexion sécurisée.
          </p>

          <button onClick={login} className="btn btn-primary btn-large">
            Se Connecter avec Keycloak
          </button>

          <div className="login-info">
            <h3>Identifiants de Test</h3>
            <div className="credentials-list">
              <div className="credential-item">
                <strong>Admin:</strong>
                <span>admin_user / admin123</span>
              </div>
              <div className="credential-item">
                <strong>User:</strong>
                <span>regular_user / user123</span>
              </div>
              <div className="credential-item">
                <strong>Mod:</strong>
                <span>mod_user / mod123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
