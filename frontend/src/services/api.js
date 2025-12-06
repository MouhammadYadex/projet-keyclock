import axios from 'axios';

/**
 * Service API pour communiquer avec le backend
 * Gère l'authentification et les intercepteurs
 */

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

// Instance Axios configurée
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Instance de Keycloak (sera définie par l'app)
let keycloakInstance = null;

/**
 * Initialiser le service API avec l'instance Keycloak
 * @param {Object} keycloak - Instance Keycloak
 */
export const initializeApiService = (keycloak) => {
  keycloakInstance = keycloak;
};

/**
 * Intercepteur de requêtes - Ajoute le token d'authentification
 */
apiClient.interceptors.request.use(
  async (config) => {
    if (keycloakInstance && keycloakInstance.authenticated) {
      try {
        // Rafraîchir le token si nécessaire
        await keycloakInstance.updateToken(30);
        
        // Ajouter le token à l'en-tête Authorization
        config.headers.Authorization = `Bearer ${keycloakInstance.token}`;
      } catch (error) {
        console.error('Failed to refresh token:', error);
        // Si le rafraîchissement échoue, rediriger vers la connexion
        keycloakInstance.login();
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Intercepteur de réponses - Gestion des erreurs
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Si erreur 401 et pas déjà tenté de rafraîchir
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      if (keycloakInstance && keycloakInstance.authenticated) {
        try {
          // Tenter de rafraîchir le token
          await keycloakInstance.updateToken(-1);
          
          // Réessayer la requête avec le nouveau token
          originalRequest.headers.Authorization = `Bearer ${keycloakInstance.token}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          // Si le rafraîchissement échoue, déconnecter
          console.error('Token refresh failed:', refreshError);
          keycloakInstance.logout();
          return Promise.reject(refreshError);
        }
      }
    }
    
    // Si erreur 403, l'utilisateur n'a pas les permissions
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data);
    }
    
    return Promise.reject(error);
  }
);

/**
 * Service API
 */
const ApiService = {
  
  // ==================== Endpoints Publics ====================
  
  /**
   * Tester l'endpoint public
   */
  getPublic: async () => {
    try {
      const response = await apiClient.get('/public');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  /**
   * Health check
   */
  healthCheck: async () => {
    try {
      const response = await apiClient.get('/health');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // ==================== Endpoints Protégés ====================
  
  /**
   * Tester l'endpoint protégé
   */
  getProtected: async () => {
    try {
      const response = await apiClient.get('/protected');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // ==================== Profil Utilisateur ====================
  
  /**
   * Obtenir le profil utilisateur
   */
  getUserProfile: async () => {
    try {
      const response = await apiClient.get('/user/profile');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  /**
   * Mettre à jour le profil utilisateur
   */
  updateUserProfile: async (profileData) => {
    try {
      const response = await apiClient.put('/user/profile', profileData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // ==================== Endpoints Modérateur ====================
  
  /**
   * Obtenir le dashboard modérateur
   */
  getModeratorDashboard: async () => {
    try {
      const response = await apiClient.get('/moderator/dashboard');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // ==================== Endpoints Admin ====================
  
  /**
   * Obtenir les données admin
   */
  getAdmin: async () => {
    try {
      const response = await apiClient.get('/admin');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  /**
   * Lister tous les utilisateurs
   */
  getAllUsers: async () => {
    try {
      const response = await apiClient.get('/admin/users');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  /**
   * Obtenir un utilisateur spécifique
   */
  getUser: async (userId) => {
    try {
      const response = await apiClient.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  /**
   * Supprimer un utilisateur
   */
  deleteUser: async (userId) => {
    try {
      const response = await apiClient.delete(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  /**
   * Obtenir les statistiques système
   */
  getSystemStats: async () => {
    try {
      const response = await apiClient.get('/admin/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  /**
   * Mettre à jour les paramètres
   */
  updateSettings: async (settings) => {
    try {
      const response = await apiClient.post('/admin/settings', settings);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // ==================== Rôles ====================
  
  /**
   * Obtenir les informations sur les rôles
   */
  getRoles: async () => {
    try {
      const response = await apiClient.get('/roles');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // ==================== Déconnexion ====================
  
  /**
   * Se déconnecter
   */
  logout: async () => {
    try {
      const response = await apiClient.post('/logout');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

export default ApiService;
