import { useKeycloak } from '@react-keycloak/web';
import { useMemo } from 'react';

/**
 * Hook personnalisé pour gérer l'authentification Keycloak
 * Fournit des méthodes et propriétés utiles pour l'authentification
 */
export const useAuth = () => {
  const { keycloak, initialized } = useKeycloak();

  /**
   * Vérifier si l'utilisateur a un rôle spécifique
   */
  const hasRole = (role) => {
    if (!keycloak || !keycloak.authenticated) {
      return false;
    }
    return keycloak.hasRealmRole(role);
  };

  /**
   * Vérifier si l'utilisateur a l'un des rôles spécifiés
   */
  const hasAnyRole = (roles) => {
    if (!keycloak || !keycloak.authenticated || !Array.isArray(roles)) {
      return false;
    }
    return roles.some(role => keycloak.hasRealmRole(role));
  };

  /**
   * Vérifier si l'utilisateur a tous les rôles spécifiés
   */
  const hasAllRoles = (roles) => {
    if (!keycloak || !keycloak.authenticated || !Array.isArray(roles)) {
      return false;
    }
    return roles.every(role => keycloak.hasRealmRole(role));
  };

  /**
   * Obtenir les informations utilisateur depuis le token
   */
  const userInfo = useMemo(() => {
    if (!keycloak || !keycloak.authenticated || !keycloak.tokenParsed) {
      return null;
    }

    const token = keycloak.tokenParsed;
    return {
      id: token.sub,
      username: token.preferred_username,
      email: token.email,
      firstName: token.given_name,
      lastName: token.family_name,
      fullName: token.name,
      roles: token.realm_access?.roles || [],
      emailVerified: token.email_verified
    };
  }, [keycloak, keycloak?.authenticated, keycloak?.tokenParsed]);

  /**
   * Obtenir les rôles de l'utilisateur
   */
  const roles = useMemo(() => {
    if (!keycloak || !keycloak.authenticated || !keycloak.tokenParsed) {
      return [];
    }
    return keycloak.tokenParsed.realm_access?.roles || [];
  }, [keycloak, keycloak?.authenticated, keycloak?.tokenParsed]);

  /**
   * Vérifier si l'utilisateur est admin
   */
  const isAdmin = useMemo(() => {
    return hasRole('admin');
  }, [keycloak?.authenticated, keycloak?.tokenParsed]);

  /**
   * Vérifier si l'utilisateur est modérateur
   */
  const isModerator = useMemo(() => {
    return hasAnyRole(['admin', 'moderator']);
  }, [keycloak?.authenticated, keycloak?.tokenParsed]);

  /**
   * Connexion
   */
  const login = () => {
    if (keycloak) {
      keycloak.login();
    }
  };

  /**
   * Déconnexion
   */
  const logout = () => {
    if (keycloak) {
      keycloak.logout({
        redirectUri: window.location.origin
      });
    }
  };

  /**
   * Enregistrement
   */
  const register = () => {
    if (keycloak) {
      keycloak.register();
    }
  };

  /**
   * Obtenir le token d'accès
   */
  const getToken = () => {
    return keycloak?.token || null;
  };

  /**
   * Rafraîchir le token
   */
  const refreshToken = async (minValidity = 30) => {
    if (keycloak && keycloak.authenticated) {
      try {
        const refreshed = await keycloak.updateToken(minValidity);
        return refreshed;
      } catch (error) {
        console.error('Failed to refresh token:', error);
        return false;
      }
    }
    return false;
  };

  /**
   * Obtenir l'URL du compte Keycloak
   */
  const getAccountUrl = () => {
    if (keycloak) {
      return keycloak.createAccountUrl();
    }
    return null;
  };

  return {
    // État d'authentification
    isAuthenticated: keycloak?.authenticated || false,
    isInitialized: initialized,
    isLoading: !initialized,
    
    // Informations utilisateur
    user: userInfo,
    roles,
    token: keycloak?.token,
    
    // Vérifications de rôles
    hasRole,
    hasAnyRole,
    hasAllRoles,
    isAdmin,
    isModerator,
    
    // Actions d'authentification
    login,
    logout,
    register,
    getToken,
    refreshToken,
    getAccountUrl,
    
    // Instance Keycloak brute (pour cas avancés)
    keycloak
  };
};

export default useAuth;
