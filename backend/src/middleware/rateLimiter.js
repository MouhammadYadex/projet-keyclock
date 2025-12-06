// ========================================
// RATE LIMITING MIDDLEWARE
// Pour protéger contre les attaques DDoS et brute force
// ========================================

const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const logger = require('./logger');

/**
 * Rate limiter général pour toutes les requêtes API
 * Limite: 100 requêtes par 15 minutes par IP
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limite à 100 requêtes par fenêtre
  message: {
    error: 'Too Many Requests',
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes'
    });
  }
});

/**
 * Rate limiter strict pour les endpoints d'authentification
 * Limite: 5 tentatives par 15 minutes par IP
 * Protection contre le brute force
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limite à 5 tentatives
  skipSuccessfulRequests: true, // Ne compte que les échecs
  message: {
    error: 'Too Many Login Attempts',
    message: 'Too many authentication attempts, please try again later.',
    retryAfter: '15 minutes'
  },
  handler: (req, res) => {
    logger.warn(`Auth rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: 'Too Many Login Attempts',
      message: 'Too many authentication attempts from this IP. Please try again in 15 minutes.',
      retryAfter: '15 minutes'
    });
  }
});

/**
 * Rate limiter pour les endpoints admin
 * Limite: 50 requêtes par 15 minutes
 */
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: {
    error: 'Too Many Requests',
    message: 'Too many admin requests, please try again later.'
  },
  handler: (req, res) => {
    logger.warn(`Admin rate limit exceeded for user: ${req.user?.username || 'unknown'}`);
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Too many admin requests, please try again later.'
    });
  }
});

/**
 * Rate limiter personnalisé par utilisateur authentifié
 * Utilise le user ID au lieu de l'IP
 */
const createUserLimiter = (max = 100, windowMs = 15 * 60 * 1000) => {
  return rateLimit({
    windowMs,
    max,
    keyGenerator: (req) => {
      // Utiliser le user ID si authentifié, sinon l'IP
      return req.user?.id || req.ip;
    },
    message: {
      error: 'Too Many Requests',
      message: 'You have exceeded the rate limit for this endpoint.'
    }
  });
};

module.exports = {
  generalLimiter,
  authLimiter,
  adminLimiter,
  createUserLimiter
};
