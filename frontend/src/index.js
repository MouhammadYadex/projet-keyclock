import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  // StrictMode désactivé pour éviter la double initialisation de Keycloak en dev
  // En production, Keycloak ne sera initialisé qu'une seule fois
  <App />
);
