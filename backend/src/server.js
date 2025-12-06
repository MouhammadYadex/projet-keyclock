require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const logger = require('./utils/logger');
const apiRoutes = require('./routes/api');

/**
 * Configuration et démarrage du serveur Express
 */

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== Middleware de sécurité ====================

// Helmet pour sécuriser les headers HTTP
app.use(helmet({
  contentSecurityPolicy: false, // Désactivé pour le développement
  crossOriginEmbedderPolicy: false
}));

// Compression des réponses
app.use(compression());

// CORS - Configuration pour permettre les requêtes du frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// ==================== Middleware de parsing ====================

// Parser pour JSON
app.use(express.json({ limit: '10mb' }));

// Parser pour URL-encoded data
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================== Logging ====================

// Logger pour toutes les requêtes HTTP
app.use(logger.logRequest);

// ==================== Routes ====================

// Route de base
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Keycloak Demo API Server',
    version: '1.0.0',
    documentation: '/api',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Routes API
app.use('/api', apiRoutes);

// ==================== Gestion des erreurs 404 ====================

app.use((req, res) => {
  logger.warn(`404 - Route not found: ${req.method} ${req.url}`);
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.method} ${req.url} not found`,
    timestamp: new Date().toISOString()
  });
});

// ==================== Middleware de gestion d'erreurs global ====================

app.use((error, req, res, next) => {
  logger.logError(error, req);
  
  // Déterminer le code de statut
  const statusCode = error.statusCode || error.status || 500;
  
  // Préparer la réponse d'erreur
  const errorResponse = {
    success: false,
    error: error.name || 'Internal Server Error',
    message: error.message || 'An unexpected error occurred',
    timestamp: new Date().toISOString()
  };
  
  // Ajouter la stack trace en développement
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = error.stack;
  }
  
  res.status(statusCode).json(errorResponse);
});

// ==================== Gestion des signaux de terminaison ====================

process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// ==================== Gestion des erreurs non capturées ====================

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// ==================== Démarrage du serveur ====================

const server = app.listen(PORT, () => {
  logger.info(`
    ╔═══════════════════════════════════════════════════════╗
    ║                                                       ║
    ║   🚀 Keycloak Demo API Server Started                ║
    ║                                                       ║
    ║   Environment: ${(process.env.NODE_ENV || 'development').padEnd(32)}║
    ║   Port:        ${PORT.toString().padEnd(32)}║
    ║   URL:         http://localhost:${PORT}${' '.repeat(17)}║
    ║                                                       ║
    ║   Keycloak:    ${(process.env.KEYCLOAK_BASE_URL || 'http://localhost:8080').padEnd(32)}║
    ║   Realm:       ${(process.env.KEYCLOAK_REALM || 'master-app').padEnd(32)}║
    ║                                                       ║
    ║   Ready to accept requests! ✨                       ║
    ║                                                       ║
    ╚═══════════════════════════════════════════════════════╝
  `);
  
  logger.info('Available endpoints:');
  logger.info('  GET  / - Server info');
  logger.info('  GET  /api/public - Public endpoint');
  logger.info('  GET  /api/health - Health check');
  logger.info('  GET  /api/protected - Protected endpoint');
  logger.info('  GET  /api/user/profile - User profile');
  logger.info('  GET  /api/admin - Admin endpoint');
  logger.info('  GET  /api/admin/users - List users');
  logger.info('  GET  /api/admin/stats - System stats');
});

module.exports = app;
