/**
 * ========================================
 * SWAGGER / OpenAPI DOCUMENTATION
 * Documentation interactive de l'API
 * Accessible sur: http://localhost:5000/api-docs
 * ========================================
 */

const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Keycloak Demo API',
      version: '1.0.0',
      description: 'API REST sécurisée avec authentification Keycloak et contrôle d\'accès basé sur les rôles (RBAC)',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      },
      {
        url: 'https://api.example.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtenu via Keycloak OAuth2/OIDC flow'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Unauthorized'
            },
            message: {
              type: 'string',
              example: 'Invalid or expired token'
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-15T10:30:00Z'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: '12345-abcde'
            },
            username: {
              type: 'string',
              example: 'john_doe'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john@example.com'
            },
            firstName: {
              type: 'string',
              example: 'John'
            },
            lastName: {
              type: 'string',
              example: 'Doe'
            },
            roles: {
              type: 'array',
              items: {
                type: 'string'
              },
              example: ['user', 'admin']
            }
          }
        },
        Stats: {
          type: 'object',
          properties: {
            totalUsers: {
              type: 'integer',
              example: 150
            },
            activeUsers: {
              type: 'integer',
              example: 45
            },
            totalRequests: {
              type: 'integer',
              example: 1250
            },
            uptime: {
              type: 'string',
              example: '5 days, 3 hours'
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Token d\'authentification manquant ou invalide',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Unauthorized',
                message: 'No token provided',
                timestamp: '2024-01-15T10:30:00Z'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Accès refusé - Rôle insuffisant',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Forbidden',
                message: 'Access denied. Required roles: admin',
                timestamp: '2024-01-15T10:30:00Z'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Ressource non trouvée',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        ServerError: {
          description: 'Erreur interne du serveur',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Public',
        description: 'Endpoints accessibles sans authentification'
      },
      {
        name: 'Authentication',
        description: 'Endpoints nécessitant une authentification'
      },
      {
        name: 'User',
        description: 'Endpoints pour les utilisateurs authentifiés'
      },
      {
        name: 'Admin',
        description: 'Endpoints réservés aux administrateurs'
      },
      {
        name: 'Health',
        description: 'Endpoints de santé et monitoring'
      }
    ]
  },
  apis: ['./src/routes/*.js'], // Fichiers contenant les annotations
};

const specs = swaggerJsdoc(options);

module.exports = {
  specs,
  swaggerUi
};
