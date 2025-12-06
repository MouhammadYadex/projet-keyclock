import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Navbar.css';

/**
 * Barre de navigation avec gestion de l'authentification
 */
const Navbar = () => {
  const { isAuthenticated, user, logout, login, isAdmin, isModerator } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🔐 Keycloak Demo
        </Link>
        
        <ul className="navbar-menu">
          <li className="navbar-item">
            <Link to="/" className="navbar-link">Accueil</Link>
          </li>
          
          {isAuthenticated && (
            <>
              <li className="navbar-item">
                <Link to="/dashboard" className="navbar-link">Dashboard</Link>
              </li>
              
              <li className="navbar-item">
                <Link to="/profile" className="navbar-link">Profil</Link>
              </li>
              
              {isModerator && (
                <li className="navbar-item">
                  <Link to="/moderator" className="navbar-link">Modérateur</Link>
                </li>
              )}
              
              {isAdmin && (
                <li className="navbar-item">
                  <Link to="/admin" className="navbar-link">Admin</Link>
                </li>
              )}
            </>
          )}
        </ul>
        
        <div className="navbar-auth">
          {isAuthenticated ? (
            <>
              <span className="navbar-user">
                👤 {user?.username}
              </span>
              <button onClick={logout} className="btn btn-secondary">
                Déconnexion
              </button>
            </>
          ) : (
            <button onClick={login} className="btn btn-primary">
              Connexion
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
