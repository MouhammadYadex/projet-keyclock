const session = require('express-session');

/**
 * Keycloak configuration for Express.js backend
 * Handles authentication and authorization with Keycloak server
 */
class KeycloakConfig {
  constructor() {
    this.baseUrl = process.env.KEYCLOAK_BASE_URL || 'http://localhost:8080';
    this.realm = process.env.KEYCLOAK_REALM || 'master-app';
    this.clientId = process.env.KEYCLOAK_CLIENT_ID || 'express-backend';
    this.clientSecret = process.env.KEYCLOAK_CLIENT_SECRET || 'backend-secret-key-12345';
  }

  /**
   * Get Keycloak configuration object
   * @returns {Object} Keycloak configuration
   */
  getConfig() {
    return {
      realm: this.realm,
      'auth-server-url': this.baseUrl,
      'ssl-required': 'external',
      resource: this.clientId,
      credentials: {
        secret: this.clientSecret
      },
      'confidential-port': 0,
      'policy-enforcer': {},
      'bearer-only': true
    };
  }

  /**
   * Get session store configuration
   * @returns {Object} Session configuration
   */
  getSessionStore() {
    const memoryStore = new session.MemoryStore();
    
    return session({
      secret: process.env.SESSION_SECRET || 'super-secret-session-key',
      resave: false,
      saveUninitialized: true,
      store: memoryStore,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      }
    });
  }

  /**
   * Get realm URL for token validation
   * @returns {string} Realm URL
   */
  getRealmUrl() {
    return `${this.baseUrl}/realms/${this.realm}`;
  }

  /**
   * Get token introspection URL
   * @returns {string} Token introspection URL
   */
  getTokenIntrospectionUrl() {
    return `${this.getRealmUrl()}/protocol/openid-connect/token/introspect`;
  }

  /**
   * Get user info URL
   * @returns {string} User info URL
   */
  getUserInfoUrl() {
    return `${this.getRealmUrl()}/protocol/openid-connect/userinfo`;
  }

  /**
   * Get logout URL
   * @returns {string} Logout URL
   */
  getLogoutUrl() {
    return `${this.getRealmUrl()}/protocol/openid-connect/logout`;
  }

  /**
   * Get JWKS URI for token validation
   * @returns {string} JWKS URI
   */
  getJwksUri() {
    return `${this.getRealmUrl()}/protocol/openid-connect/certs`;
  }
}

module.exports = new KeycloakConfig();
