import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ReactKeycloakProvider } from '@react-keycloak/web';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import keycloak from './keycloak';
import { initializeApiService } from './services/api';

// Components
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Unauthorized from './pages/Unauthorized';

import './App.css';

/**
 * Configuration de Keycloak
 */
const keycloakProviderInitConfig = {
  onLoad: 'check-sso',
  silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
  pkceMethod: 'S256',
  checkLoginIframe: false
};

/**
 * Composant principal de l'application
 */
function App() {
  
  const handleKeycloakEvent = (event, error) => {
    console.log('Keycloak Event:', event, error);
  };

  const handleKeycloakTokens = (tokens) => {
    console.log('Keycloak Tokens Updated');
    console.log('📝 Access Token:', tokens.token);
    console.log('🔍 Token Décodé:', keycloak.tokenParsed);
    console.log('👤 Username:', keycloak.tokenParsed?.preferred_username);
    console.log('🎭 Rôles:', keycloak.tokenParsed?.realm_access?.roles);
    // Toujours réinitialiser l'API service avec la dernière instance Keycloak
    initializeApiService(keycloak);
  };

  return (
    <ReactKeycloakProvider
      authClient={keycloak}
      initOptions={keycloakProviderInitConfig}
      onEvent={handleKeycloakEvent}
      onTokens={handleKeycloakTokens}
      LoadingComponent={
        <div className="app-loading">
          <div className="spinner-large"></div>
          <p>Initialisation de l'authentification...</p>
        </div>
      }
      onReady={(authenticated) => {
        console.log(`Keycloak Ready. Authenticated: ${authenticated}`);
        // Initialiser le service API avec l'instance Keycloak
        initializeApiService(keycloak);
      }}
    >
      <Router>
        <div className="app">
          <Navbar />
          
          <main className="app-content">
            <Routes>
              {/* Routes publiques */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/unauthorized" element={<Unauthorized />} />

              {/* Routes protégées - Tous les utilisateurs authentifiés */}
              <Route 
                path="/dashboard" 
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                } 
              />

              {/* Routes protégées - Modérateur uniquement */}
              <Route 
                path="/moderator" 
                element={
                  <PrivateRoute roles={['moderator', 'admin']}>
                    <Dashboard />
                  </PrivateRoute>
                } 
              />

              {/* Routes protégées - Admin uniquement */}
              <Route 
                path="/admin" 
                element={
                  <PrivateRoute roles={['admin']}>
                    <Admin />
                  </PrivateRoute>
                } 
              />

              {/* Route 404 */}
              <Route 
                path="*" 
                element={
                  <div className="not-found">
                    <h1>404</h1>
                    <p>Page non trouvée</p>
                    <a href="/" className="btn btn-primary">Retour à l'accueil</a>
                  </div>
                } 
              />
            </Routes>
          </main>

          {/* Notifications Toast */}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </Router>
    </ReactKeycloakProvider>
  );
}

export default App;
