import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Unauthorized.css';

/**
 * Page d'accès non autorisé
 */
const Unauthorized = () => {
  const { user, roles } = useAuth();

  return (
    <div className="unauthorized-container">
      <div className="unauthorized-card">
        <div className="unauthorized-icon">🚫</div>
        <h1>Accès Refusé</h1>
        <p className="unauthorized-message">
          Vous n'avez pas les permissions nécessaires pour accéder à cette page.
        </p>

        {user && (
          <div className="user-info-box">
            <h3>Vos informations actuelles:</h3>
            <div className="info-item">
              <span className="info-label">Utilisateur:</span>
              <span className="info-value">{user.username}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Rôles:</span>
              <div className="roles-list">
                {roles.map(role => (
                  <span key={role} className={`badge badge-${role}`}>
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="unauthorized-actions">
          <Link to="/" className="btn btn-primary">
            Retour à l'Accueil
          </Link>
          <Link to="/dashboard" className="btn btn-secondary">
            Aller au Dashboard
          </Link>
        </div>

        <div className="help-text">
          <p>
            Si vous pensez qu'il s'agit d'une erreur, veuillez contacter un administrateur.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
