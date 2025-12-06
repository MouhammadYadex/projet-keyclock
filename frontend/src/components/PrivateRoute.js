import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Composant PrivateRoute pour protéger les routes
 * Redirige vers la page de connexion si non authentifié
 */
const PrivateRoute = ({ children, roles = null, fallback = '/unauthorized' }) => {
  const { isAuthenticated, isLoading, hasAnyRole } = useAuth();

  // Attendre l'initialisation de Keycloak
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  // Vérifier l'authentification
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Vérifier les rôles si spécifiés
  if (roles && !hasAnyRole(roles)) {
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default PrivateRoute;
