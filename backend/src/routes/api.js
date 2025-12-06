const express = require('express');
const router = express.Router();
const AuthMiddleware = require('../middleware/auth');
const RoleUtils = require('../utils/roleUtils');
const logger = require('../utils/logger');

/**
 * Routes publiques - Accessibles sans authentification
 */

/**
 * @route   GET /api/public
 * @desc    Endpoint public de test
 * @access  Public
 */
router.get('/public', (req, res) => {
  logger.info('Public endpoint accessed');
  res.json({
    success: true,
    message: 'This is a public endpoint - no authentication required',
    timestamp: new Date().toISOString(),
    data: {
      version: '1.0.0',
      description: 'Keycloak Demo API'
    }
  });
});

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * Routes protégées - Requièrent une authentification
 */

/**
 * @route   GET /api/protected
 * @desc    Endpoint protégé - requiert authentification
 * @access  Private (tous les utilisateurs authentifiés)
 */
router.get('/protected', 
  AuthMiddleware.authenticate,
  (req, res) => {
    logger.info(`Protected endpoint accessed by ${req.user.username}`);
    res.json({
      success: true,
      message: 'You have accessed a protected endpoint',
      user: {
        username: req.user.username,
        email: req.user.email,
        roles: req.user.roles
      },
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   GET /api/user/profile
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @access  Private
 */
router.get('/user/profile',
  AuthMiddleware.authenticate,
  (req, res) => {
    logger.info(`Profile accessed by ${req.user.username}`);
    
    const authContext = RoleUtils.createAuthContext(req.user);
    
    res.json({
      success: true,
      profile: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        roles: req.user.roles,
        effectiveRoles: authContext.effectiveRoles,
        permissions: authContext.permissions,
        isAdmin: authContext.isAdmin,
        isModerator: authContext.isModerator
      },
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   PUT /api/user/profile
 * @desc    Mettre à jour le profil utilisateur (simulation)
 * @access  Private
 */
router.put('/user/profile',
  AuthMiddleware.authenticate,
  (req, res) => {
    const { firstName, lastName } = req.body;
    
    logger.info(`Profile update attempted by ${req.user.username}`);
    
    // Simulation de mise à jour (dans une vraie app, cela irait dans une DB)
    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: {
        ...req.user,
        firstName: firstName || req.user.firstName,
        lastName: lastName || req.user.lastName
      },
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * Routes modérateur - Requièrent le rôle moderator ou admin
 */

/**
 * @route   GET /api/moderator/dashboard
 * @desc    Dashboard modérateur
 * @access  Private (moderator, admin)
 */
router.get('/moderator/dashboard',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRoles(['moderator', 'admin']),
  (req, res) => {
    logger.info(`Moderator dashboard accessed by ${req.user.username}`);
    
    res.json({
      success: true,
      message: 'Welcome to moderator dashboard',
      user: req.user.username,
      stats: {
        totalUsers: 42,
        activeUsers: 28,
        pendingReports: 5,
        resolvedToday: 12
      },
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * Routes admin - Requièrent le rôle admin
 */

/**
 * @route   GET /api/admin
 * @desc    Endpoint admin principal
 * @access  Private (admin only)
 */
router.get('/admin',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireAdmin,
  (req, res) => {
    logger.info(`Admin endpoint accessed by ${req.user.username}`);
    
    res.json({
      success: true,
      message: 'Welcome to admin panel',
      user: req.user.username,
      adminLevel: 'full',
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   GET /api/admin/users
 * @desc    Lister tous les utilisateurs (simulation)
 * @access  Private (admin only)
 */
router.get('/admin/users',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireAdmin,
  (req, res) => {
    logger.info(`User list accessed by admin ${req.user.username}`);
    
    // Simulation de données utilisateurs
    const users = [
      {
        id: '1',
        username: 'admin_user',
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        roles: ['admin'],
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: '2',
        username: 'regular_user',
        email: 'user@example.com',
        firstName: 'Regular',
        lastName: 'User',
        roles: ['user'],
        status: 'active',
        createdAt: '2024-01-15T00:00:00Z'
      },
      {
        id: '3',
        username: 'mod_user',
        email: 'moderator@example.com',
        firstName: 'Moderator',
        lastName: 'User',
        roles: ['moderator'],
        status: 'active',
        createdAt: '2024-02-01T00:00:00Z'
      }
    ];
    
    res.json({
      success: true,
      count: users.length,
      users: users,
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   GET /api/admin/users/:userId
 * @desc    Obtenir les détails d'un utilisateur spécifique
 * @access  Private (admin only)
 */
router.get('/admin/users/:userId',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireAdmin,
  (req, res) => {
    const { userId } = req.params;
    
    logger.info(`User details requested for ID ${userId} by admin ${req.user.username}`);
    
    // Simulation
    res.json({
      success: true,
      user: {
        id: userId,
        username: 'example_user',
        email: 'example@example.com',
        firstName: 'Example',
        lastName: 'User',
        roles: ['user'],
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        lastLogin: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   DELETE /api/admin/users/:userId
 * @desc    Supprimer un utilisateur (simulation)
 * @access  Private (admin only)
 */
router.delete('/admin/users/:userId',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireAdmin,
  (req, res) => {
    const { userId } = req.params;
    
    logger.info(`User deletion requested for ID ${userId} by admin ${req.user.username}`);
    
    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete your own account'
      });
    }
    
    res.json({
      success: true,
      message: `User ${userId} deleted successfully`,
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   GET /api/admin/stats
 * @desc    Obtenir les statistiques système
 * @access  Private (admin only)
 */
router.get('/admin/stats',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireAdmin,
  (req, res) => {
    logger.info(`System stats accessed by admin ${req.user.username}`);
    
    res.json({
      success: true,
      stats: {
        totalUsers: 150,
        activeUsers: 98,
        totalSessions: 245,
        activeSessions: 42,
        apiCalls24h: 15823,
        errorRate: 0.02,
        avgResponseTime: '45ms',
        systemUptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage()
      },
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   POST /api/admin/settings
 * @desc    Mettre à jour les paramètres système (simulation)
 * @access  Private (admin only)
 */
router.post('/admin/settings',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireAdmin,
  (req, res) => {
    const settings = req.body;
    
    logger.info(`Settings update by admin ${req.user.username}`, settings);
    
    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings: settings,
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   GET /api/roles
 * @desc    Obtenir les informations sur les rôles disponibles
 * @access  Private
 */
router.get('/roles',
  AuthMiddleware.authenticate,
  (req, res) => {
    logger.info(`Roles info accessed by ${req.user.username}`);
    
    const userContext = RoleUtils.createAuthContext(req.user);
    
    res.json({
      success: true,
      availableRoles: Object.values(RoleUtils.ROLES),
      userRoles: req.user.roles,
      userPermissions: userContext.permissions,
      roleHierarchy: RoleUtils.ROLE_HIERARCHY,
      timestamp: new Date().toISOString()
    });
  }
);

/**
 * @route   POST /api/logout
 * @desc    Déconnexion (invalidation du token côté client)
 * @access  Private
 */
router.post('/logout',
  AuthMiddleware.authenticate,
  (req, res) => {
    logger.info(`User ${req.user.username} logged out`);
    
    // Note: Avec JWT, la déconnexion est principalement gérée côté client
    // Pour une vraie invalidation, il faudrait une blacklist de tokens
    res.json({
      success: true,
      message: 'Logged out successfully',
      timestamp: new Date().toISOString()
    });
  }
);

module.exports = router;
