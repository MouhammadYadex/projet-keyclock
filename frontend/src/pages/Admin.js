import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import ApiService from '../services/api';
import { toast } from 'react-toastify';
import './Admin.css';

/**
 * Page Admin - Accessible uniquement aux administrateurs
 */
const Admin = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    await Promise.all([
      loadUsers(),
      loadStats()
    ]);
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getAllUsers();
      setUsers(data.users);
      toast.success(`${data.count} utilisateurs chargés`);
    } catch (error) {
      toast.error('Erreur lors du chargement des utilisateurs');
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await ApiService.getSystemStats();
      setStats(data.stats);
    } catch (error) {
      toast.error('Erreur lors du chargement des statistiques');
      console.error('Error loading stats:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await ApiService.deleteUser(userId);
      toast.success('Utilisateur supprimé avec succès');
      await loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Erreur lors de la suppression');
      console.error('Error deleting user:', error);
    }
  };

  const getRoleBadgeClass = (roles) => {
    if (roles.includes('admin')) return 'badge-admin';
    if (roles.includes('moderator')) return 'badge-moderator';
    return 'badge-user';
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>👑 Panel Administrateur</h1>
        <p>Gestion complète du système</p>
      </div>

      {/* Tabs Navigation */}
      <div className="admin-tabs">
        <button 
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Vue d'ensemble
        </button>
        <button 
          className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Utilisateurs
        </button>
        <button 
          className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          📈 Statistiques
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="tab-content">
          <div className="overview-grid">
            <div className="overview-card">
              <div className="overview-icon">👥</div>
              <div className="overview-content">
                <div className="overview-value">{stats?.totalUsers || 0}</div>
                <div className="overview-label">Total Utilisateurs</div>
              </div>
            </div>

            <div className="overview-card">
              <div className="overview-icon">✅</div>
              <div className="overview-content">
                <div className="overview-value">{stats?.activeUsers || 0}</div>
                <div className="overview-label">Utilisateurs Actifs</div>
              </div>
            </div>

            <div className="overview-card">
              <div className="overview-icon">🔐</div>
              <div className="overview-content">
                <div className="overview-value">{stats?.activeSessions || 0}</div>
                <div className="overview-label">Sessions Actives</div>
              </div>
            </div>

            <div className="overview-card">
              <div className="overview-icon">📡</div>
              <div className="overview-content">
                <div className="overview-value">{stats?.apiCalls24h || 0}</div>
                <div className="overview-label">Appels API (24h)</div>
              </div>
            </div>

            <div className="overview-card">
              <div className="overview-icon">⚡</div>
              <div className="overview-content">
                <div className="overview-value">{stats?.avgResponseTime || 'N/A'}</div>
                <div className="overview-label">Temps Moyen</div>
              </div>
            </div>

            <div className="overview-card">
              <div className="overview-icon">❌</div>
              <div className="overview-content">
                <div className="overview-value">{stats?.errorRate ? `${(stats.errorRate * 100).toFixed(2)}%` : '0%'}</div>
                <div className="overview-label">Taux d'Erreur</div>
              </div>
            </div>
          </div>

          <div className="admin-welcome">
            <h2>Bienvenue, {user?.firstName || user?.username} !</h2>
            <p>Vous êtes connecté en tant qu'administrateur système.</p>
            <div className="admin-actions">
              <button onClick={loadUsers} className="btn btn-primary">
                🔄 Rafraîchir les Données
              </button>
              <button onClick={() => setActiveTab('users')} className="btn btn-secondary">
                👥 Voir les Utilisateurs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="tab-content">
          <div className="users-header">
            <h2>👥 Gestion des Utilisateurs</h2>
            <button onClick={loadUsers} className="btn btn-secondary" disabled={loading}>
              {loading ? '⏳ Chargement...' : '🔄 Rafraîchir'}
            </button>
          </div>

          {loading && users.length === 0 ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Chargement des utilisateurs...</p>
            </div>
          ) : (
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Utilisateur</th>
                    <th>Email</th>
                    <th>Nom Complet</th>
                    <th>Rôles</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="user-cell">
                          <span className="user-avatar">👤</span>
                          <span className="user-username">{u.username}</span>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>{`${u.firstName} ${u.lastName}`}</td>
                      <td>
                        <div className="roles-cell">
                          {u.roles.map(role => (
                            <span key={role} className={`badge ${getRoleBadgeClass(u.roles)}`}>
                              {role}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${u.status === 'active' ? 'active' : 'inactive'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="btn-icon btn-danger"
                            onClick={() => handleDeleteUser(u.id)}
                            title="Supprimer"
                            disabled={u.id === user?.id}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Stats Tab */}
      {activeTab === 'stats' && stats && (
        <div className="tab-content">
          <h2>📈 Statistiques Système</h2>
          
          <div className="stats-grid">
            <div className="stat-card">
              <h3>⏱️ Performance</h3>
              <div className="stat-items">
                <div className="stat-item">
                  <span className="stat-label">Temps de réponse moyen:</span>
                  <span className="stat-value">{stats.avgResponseTime}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Appels API (24h):</span>
                  <span className="stat-value">{stats.apiCalls24h.toLocaleString()}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Taux d'erreur:</span>
                  <span className="stat-value">{(stats.errorRate * 100).toFixed(2)}%</span>
                </div>
              </div>
            </div>

            <div className="stat-card">
              <h3>👥 Utilisateurs</h3>
              <div className="stat-items">
                <div className="stat-item">
                  <span className="stat-label">Total utilisateurs:</span>
                  <span className="stat-value">{stats.totalUsers}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Utilisateurs actifs:</span>
                  <span className="stat-value">{stats.activeUsers}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Sessions actives:</span>
                  <span className="stat-value">{stats.activeSessions}</span>
                </div>
              </div>
            </div>

            <div className="stat-card">
              <h3>💾 Système</h3>
              <div className="stat-items">
                <div className="stat-item">
                  <span className="stat-label">Uptime:</span>
                  <span className="stat-value">{Math.floor(stats.systemUptime / 3600)}h</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Mémoire utilisée:</span>
                  <span className="stat-value">
                    {(stats.memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Mémoire totale:</span>
                  <span className="stat-value">
                    {(stats.memoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="raw-stats">
            <h3>Données Brutes</h3>
            <pre className="code-block">
              {JSON.stringify(stats, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
