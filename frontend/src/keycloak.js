import Keycloak from 'keycloak-js';

/**
 * Configuration de l'instance Keycloak
 * Utilisation d'un singleton pour éviter les initialisations multiples
 */
let keycloakInstance = null;

const getKeycloakInstance = () => {
  if (!keycloakInstance) {
    keycloakInstance = new Keycloak({
      url: process.env.REACT_APP_KEYCLOAK_URL || 'http://localhost:8080',
      realm: process.env.REACT_APP_KEYCLOAK_REALM || 'master-app',
      clientId: process.env.REACT_APP_KEYCLOAK_CLIENT_ID || 'react-frontend'
    });
  }
  return keycloakInstance;
};

const keycloak = getKeycloakInstance();

export default keycloak;
