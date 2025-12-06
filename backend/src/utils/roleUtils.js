/**
 * Utilitaires pour la gestion des rôles et permissions
 * Aide à vérifier les autorisations des utilisateurs
 */

class RoleUtils {
  
  /**
   * Rôles disponibles dans l'application
   */
  static ROLES = {
    ADMIN: 'admin',
    USER: 'user',
    MODERATOR: 'moderator'
  };

  /**
   * Hiérarchie des rôles (rôle supérieur inclut les permissions inférieures)
   */
  static ROLE_HIERARCHY = {
    [RoleUtils.ROLES.ADMIN]: [RoleUtils.ROLES.ADMIN, RoleUtils.ROLES.MODERATOR, RoleUtils.ROLES.USER],
    [RoleUtils.ROLES.MODERATOR]: [RoleUtils.ROLES.MODERATOR, RoleUtils.ROLES.USER],
    [RoleUtils.ROLES.USER]: [RoleUtils.ROLES.USER]
  };

  /**
   * Permissions par ressource
   */
  static PERMISSIONS = {
    USERS: {
      CREATE: 'users:create',
      READ: 'users:read',
      UPDATE: 'users:update',
      DELETE: 'users:delete',
      LIST: 'users:list'
    },
    PROFILE: {
      READ: 'profile:read',
      UPDATE: 'profile:update'
    },
    ADMIN: {
      DASHBOARD: 'admin:dashboard',
      SETTINGS: 'admin:settings',
      LOGS: 'admin:logs'
    }
  };

  /**
   * Mapping des rôles vers les permissions
   */
  static ROLE_PERMISSIONS = {
    [RoleUtils.ROLES.ADMIN]: [
      ...Object.values(RoleUtils.PERMISSIONS.USERS),
      ...Object.values(RoleUtils.PERMISSIONS.PROFILE),
      ...Object.values(RoleUtils.PERMISSIONS.ADMIN)
    ],
    [RoleUtils.ROLES.MODERATOR]: [
      RoleUtils.PERMISSIONS.USERS.READ,
      RoleUtils.PERMISSIONS.USERS.LIST,
      RoleUtils.PERMISSIONS.USERS.UPDATE,
      ...Object.values(RoleUtils.PERMISSIONS.PROFILE)
    ],
    [RoleUtils.ROLES.USER]: [
      ...Object.values(RoleUtils.PERMISSIONS.PROFILE)
    ]
  };

  /**
   * Vérifie si un utilisateur a un rôle spécifique
   * @param {Object} user - Objet utilisateur
   * @param {string} role - Rôle à vérifier
   * @returns {boolean} True si l'utilisateur a le rôle
   */
  static hasRole(user, role) {
    if (!user || !user.roles) {
      return false;
    }
    
    return user.roles.includes(role);
  }

  /**
   * Vérifie si un utilisateur a l'un des rôles spécifiés
   * @param {Object} user - Objet utilisateur
   * @param {Array} roles - Rôles à vérifier
   * @returns {boolean} True si l'utilisateur a au moins un des rôles
   */
  static hasAnyRole(user, roles) {
    if (!user || !user.roles || !Array.isArray(roles)) {
      return false;
    }
    
    return roles.some(role => user.roles.includes(role));
  }

  /**
   * Vérifie si un utilisateur a tous les rôles spécifiés
   * @param {Object} user - Objet utilisateur
   * @param {Array} roles - Rôles à vérifier
   * @returns {boolean} True si l'utilisateur a tous les rôles
   */
  static hasAllRoles(user, roles) {
    if (!user || !user.roles || !Array.isArray(roles)) {
      return false;
    }
    
    return roles.every(role => user.roles.includes(role));
  }

  /**
   * Vérifie si un utilisateur est administrateur
   * @param {Object} user - Objet utilisateur
   * @returns {boolean} True si l'utilisateur est admin
   */
  static isAdmin(user) {
    return RoleUtils.hasRole(user, RoleUtils.ROLES.ADMIN);
  }

  /**
   * Vérifie si un utilisateur est modérateur ou admin
   * @param {Object} user - Objet utilisateur
   * @returns {boolean} True si l'utilisateur est modérateur ou admin
   */
  static isModerator(user) {
    return RoleUtils.hasAnyRole(user, [RoleUtils.ROLES.ADMIN, RoleUtils.ROLES.MODERATOR]);
  }

  /**
   * Obtient tous les rôles effectifs d'un utilisateur (incluant la hiérarchie)
   * @param {Object} user - Objet utilisateur
   * @returns {Array} Liste des rôles effectifs
   */
  static getEffectiveRoles(user) {
    if (!user || !user.roles) {
      return [];
    }

    const effectiveRoles = new Set();
    
    user.roles.forEach(role => {
      if (RoleUtils.ROLE_HIERARCHY[role]) {
        RoleUtils.ROLE_HIERARCHY[role].forEach(effectiveRole => {
          effectiveRoles.add(effectiveRole);
        });
      }
    });

    return Array.from(effectiveRoles);
  }

  /**
   * Vérifie si un utilisateur a une permission spécifique
   * @param {Object} user - Objet utilisateur
   * @param {string} permission - Permission à vérifier
   * @returns {boolean} True si l'utilisateur a la permission
   */
  static hasPermission(user, permission) {
    if (!user || !user.roles) {
      return false;
    }

    const userPermissions = RoleUtils.getUserPermissions(user);
    return userPermissions.includes(permission);
  }

  /**
   * Obtient toutes les permissions d'un utilisateur
   * @param {Object} user - Objet utilisateur
   * @returns {Array} Liste des permissions
   */
  static getUserPermissions(user) {
    if (!user || !user.roles) {
      return [];
    }

    const permissions = new Set();
    
    user.roles.forEach(role => {
      if (RoleUtils.ROLE_PERMISSIONS[role]) {
        RoleUtils.ROLE_PERMISSIONS[role].forEach(permission => {
          permissions.add(permission);
        });
      }
    });

    return Array.from(permissions);
  }

  /**
   * Filtre les données basées sur les permissions de l'utilisateur
   * @param {Object} user - Objet utilisateur
   * @param {Array} data - Données à filtrer
   * @param {Function} filterFn - Fonction de filtrage
   * @returns {Array} Données filtrées
   */
  static filterByPermissions(user, data, filterFn) {
    if (!Array.isArray(data)) {
      return data;
    }

    if (RoleUtils.isAdmin(user)) {
      return data; // Admin voit tout
    }

    return data.filter(item => filterFn(user, item));
  }

  /**
   * Crée un objet de contexte d'autorisation pour un utilisateur
   * @param {Object} user - Objet utilisateur
   * @returns {Object} Contexte d'autorisation
   */
  static createAuthContext(user) {
    return {
      user,
      roles: user?.roles || [],
      effectiveRoles: RoleUtils.getEffectiveRoles(user),
      permissions: RoleUtils.getUserPermissions(user),
      isAdmin: RoleUtils.isAdmin(user),
      isModerator: RoleUtils.isModerator(user),
      hasRole: (role) => RoleUtils.hasRole(user, role),
      hasAnyRole: (roles) => RoleUtils.hasAnyRole(user, roles),
      hasPermission: (permission) => RoleUtils.hasPermission(user, permission)
    };
  }

  /**
   * Valide un objet utilisateur
   * @param {Object} user - Objet utilisateur à valider
   * @returns {boolean} True si l'utilisateur est valide
   */
  static validateUser(user) {
    return user && 
           typeof user === 'object' && 
           user.id && 
           user.username && 
           Array.isArray(user.roles);
  }

  /**
   * Sanitise les informations utilisateur pour les réponses publiques
   * @param {Object} user - Objet utilisateur
   * @param {Object} requester - Utilisateur qui fait la demande
   * @returns {Object} Informations utilisateur sanitisées
   */
  static sanitizeUserInfo(user, requester = null) {
    const publicInfo = {
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName
    };

    // Si le demandeur est admin ou c'est le même utilisateur, inclure plus d'infos
    if (requester && (RoleUtils.isAdmin(requester) || requester.id === user.id)) {
      publicInfo.email = user.email;
      publicInfo.roles = user.roles;
    }

    return publicInfo;
  }
}

module.exports = RoleUtils;
