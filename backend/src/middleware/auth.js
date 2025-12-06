const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');
const axios = require('axios');
const keycloakConfig = require('../config/keycloak');
const logger = require('../utils/logger');

// JWKS Client pour la validation des tokens
const client = jwksClient({
  jwksUri: keycloakConfig.getJwksUri(),
  requestHeaders: {},
  timeout: 30000,
  cache: true,
  rateLimit: true,
  jwksRequestsPerMinute: 5
});

/**
 * Middleware d'authentification Keycloak
 * Vérifie et valide les tokens JWT dans les headers Authorization
 */
class AuthMiddleware {
  
  /**
   * Middleware pour vérifier l'authentification
   * @param {Object} req - Request object
   * @param {Object} res - Response object  
   * @param {Function} next - Next middleware function
   */
  static async authenticate(req, res, next) {
    try {
      const token = AuthMiddleware.extractToken(req);
      
      if (!token) {
        logger.warn('No token provided in request');
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'No token provided'
        });
      }

      // Décoder le token sans vérification pour obtenir le header
      const decodedHeader = jwt.decode(token, { complete: true });
      
      if (!decodedHeader) {
        logger.warn('Invalid token format');
        return res.status(401).json({
          error: 'Unauthorized', 
          message: 'Invalid token format'
        });
      }

      // Obtenir la clé publique
      const key = await AuthMiddleware.getSigningKey(decodedHeader.header.kid);
      
      // Vérifier le token
      const decoded = jwt.verify(token, key, {
        algorithms: ['RS256'],
        issuer: keycloakConfig.getRealmUrl()
      });

      // Attacher les informations utilisateur à la requête
      req.user = {
        id: decoded.sub,
        username: decoded.preferred_username,
        email: decoded.email,
        firstName: decoded.given_name,
        lastName: decoded.family_name,
        roles: decoded.realm_access?.roles || [],
        clientRoles: decoded.resource_access || {},
        token: token
      };

      logger.info(`User authenticated: ${req.user.username}`);
      next();
      
    } catch (error) {
      logger.error('Authentication error:', error);
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          error: 'Token Expired',
          message: 'Your session has expired, please login again'
        });
      }
      
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          error: 'Invalid Token',
          message: 'Invalid token provided'
        });
      }

      return res.status(500).json({
        error: 'Authentication Error',
        message: 'Failed to authenticate token'
      });
    }
  }

  /**
   * Middleware pour vérifier les rôles
   * @param {Array|string} roles - Rôles requis
   * @returns {Function} Middleware function
   */
  static requireRoles(roles) {
    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required'
        });
      }

      const userRoles = req.user.roles || [];
      const hasRequiredRole = requiredRoles.some(role => 
        userRoles.includes(role)
      );

      if (!hasRequiredRole) {
        logger.warn(`Access denied for user ${req.user.username}. Required roles: ${requiredRoles.join(', ')}, User roles: ${userRoles.join(', ')}`);
        return res.status(403).json({
          error: 'Forbidden',
          message: `Access denied. Required roles: ${requiredRoles.join(', ')}`
        });
      }

      logger.info(`Role check passed for user ${req.user.username}`);
      next();
    };
  }

  /**
   * Middleware pour vérifier si l'utilisateur est admin
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Next middleware function
   */
  static requireAdmin(req, res, next) {
    return AuthMiddleware.requireRoles(['admin'])(req, res, next);
  }

  /**
   * Middleware optionnel d'authentification
   * Attache les infos utilisateur si un token valide est fourni
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Next middleware function
   */
  static async optionalAuth(req, res, next) {
    try {
      const token = AuthMiddleware.extractToken(req);
      
      if (!token) {
        return next();
      }

      await AuthMiddleware.authenticate(req, res, next);
    } catch (error) {
      // En cas d'erreur, continuer sans authentification
      next();
    }
  }

  /**
   * Extraire le token du header Authorization
   * @param {Object} req - Request object
   * @returns {string|null} Token JWT ou null
   */
  static extractToken(req) {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return null;
    }

    const parts = authHeader.split(' ');
    
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }

  /**
   * Obtenir la clé de signature pour valider le token
   * @param {string} kid - Key ID du token
   * @returns {string} Clé de signature
   */
  static async getSigningKey(kid) {
    return new Promise((resolve, reject) => {
      client.getSigningKey(kid, (err, key) => {
        if (err) {
          reject(err);
        } else {
          const signingKey = key.getPublicKey();
          resolve(signingKey);
        }
      });
    });
  }

  /**
   * Valider le token avec Keycloak (méthode alternative)
   * @param {string} token - Token JWT
   * @returns {Object} Informations du token
   */
  static async introspectToken(token) {
    try {
      const response = await axios.post(
        keycloakConfig.getTokenIntrospectionUrl(),
        new URLSearchParams({
          token: token,
          client_id: keycloakConfig.clientId,
          client_secret: keycloakConfig.clientSecret
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      return response.data;
    } catch (error) {
      logger.error('Token introspection failed:', error);
      throw new Error('Token validation failed');
    }
  }

  /**
   * Obtenir les informations utilisateur depuis Keycloak
   * @param {string} token - Token JWT
   * @returns {Object} Informations utilisateur
   */
  static async getUserInfo(token) {
    try {
      const response = await axios.get(
        keycloakConfig.getUserInfoUrl(),
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      return response.data;
    } catch (error) {
      logger.error('Get user info failed:', error);
      throw new Error('Failed to get user information');
    }
  }
}

module.exports = AuthMiddleware;
