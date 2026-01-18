import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../utils/api';
import logoImage from '../image/logo.png';
import CitizenIDCard from '../components/CitizenIDCard';
import DownloadPDFButton from '../components/DownloadPDFButton';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_citizens: 0,
    active_citizens: 0,
    total_admins: 0,
    total_users: 0
  });
  const [citizens, setCitizens] = useState([]);
  const [latestRegistrations, setLatestRegistrations] = useState([]);
  const [adminActivities, setAdminActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 10 });
  const [activeSection, setActiveSection] = useState('manage-citizens');
  const [showAddCitizenModal, setShowAddCitizenModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]); // Users without citizens for dropdown
  const [editingUser, setEditingUser] = useState(null);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editingCitizen, setEditingCitizen] = useState(null);
  const [showEditCitizenModal, setShowEditCitizenModal] = useState(false);
  const [viewingCitizen, setViewingCitizen] = useState(null);
  const [showViewIDCardModal, setShowViewIDCardModal] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch statistics
      const statsResponse = await api.get('/api/admin/stats.php');
      if (statsResponse.data.success) {
        setStats(statsResponse.data.stats);
      }

      // Fetch citizens with debounced search
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pagination.limit.toString()
      });
      if (debouncedSearchQuery) {
        params.append('search', debouncedSearchQuery);
      }
      const citizensResponse = await api.get(`/api/admin/citizens.php?${params}`);
      if (citizensResponse.data.success) {
        setCitizens(citizensResponse.data.citizens);
        setPagination(citizensResponse.data.pagination);
      }

      // Fetch activities
      const activitiesResponse = await api.get('/api/admin/activities.php?limit=5');
      if (activitiesResponse.data.success) {
        setLatestRegistrations(activitiesResponse.data.latest_registrations);
        setAdminActivities(activitiesResponse.data.admin_activities);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  }, [debouncedSearchQuery, currentPage, pagination.limit]);

  const fetchUsers = useCallback(async () => {
    try {
      setUsersLoading(true);
      const params = new URLSearchParams();
      if (userSearchQuery) {
        params.append('search', userSearchQuery);
      }
      const response = await api.get(`/api/admin/users.php?${params}`);
      if (response.data.success) {
        setUsers(response.data.users);
      }
      setUsersLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsersLoading(false);
    }
  }, [userSearchQuery]);

  const fetchAvailableUsers = useCallback(async () => {
    try {
      const response = await api.get('/api/admin/users.php');
      if (response.data.success) {
        // Filter users who don't have citizen records yet
        const usersWithoutCitizens = response.data.users.filter(u => !u.citizen_id);
        setAvailableUsers(usersWithoutCitizens);
      }
    } catch (error) {
      console.error('Error fetching available users:', error);
    }
  }, []);

  useEffect(() => {
    if (activeSection === 'manage-citizens' || activeSection === 'dashboard' || activeSection === 'id-cards') {
      fetchData();
    }
  }, [fetchData, activeSection]);

  useEffect(() => {
    if (activeSection === 'user-management') {
      fetchUsers();
    }
  }, [fetchUsers, activeSection]);

  useEffect(() => {
    if (showAddCitizenModal) {
      fetchAvailableUsers();
    }
  }, [showAddCitizenModal, fetchAvailableUsers]);

  useEffect(() => {
    localStorage.setItem('darkMode', isDarkMode.toString());
    if (isDarkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Validation schemas
  const CreateCitizenSchema = Yup.object().shape({
    user_id: Yup.number().required('User selection is required'),
    full_name: Yup.string().required('Full name is required'),
    sex: Yup.string().required('Sex is required'),
    date_of_birth: Yup.date().required('Date of birth is required'),
    marital_status: Yup.string().required('Marital status is required'),
    phone_number: Yup.string(),
    address: Yup.string(),
    mother_name: Yup.string(),
    registration_date: Yup.date().required('Registration date is required'),
    expiration_date: Yup.date()
      .required('Expiration date is required')
      .min(Yup.ref('registration_date'), 'Expiration date must be after registration date')
  });

  const EditUserSchema = Yup.object().shape({
    email: Yup.string().email('Invalid email address').required('Email is required'),
    full_name: Yup.string(),
    sex: Yup.string(),
    date_of_birth: Yup.date(),
    marital_status: Yup.string(),
    phone_number: Yup.string(),
    address: Yup.string(),
    mother_name: Yup.string()
  });

  const EditCitizenSchema = Yup.object().shape({
    full_name: Yup.string().required('Full name is required'),
    sex: Yup.string().required('Sex is required'),
    date_of_birth: Yup.date().required('Date of birth is required'),
    marital_status: Yup.string().required('Marital status is required'),
    phone_number: Yup.string(),
    address: Yup.string(),
    mother_name: Yup.string(),
    registration_date: Yup.date().required('Registration date is required'),
    expiration_date: Yup.date()
      .required('Expiration date is required')
      .min(Yup.ref('registration_date'), 'Expiration date must be after registration date')
  });

  const handleCreateCitizen = async (values, { setSubmitting, setErrors }) => {
    try {
      const response = await api.post('/api/admin/create-citizen.php', values);
      if (response.data.success) {
        setShowAddCitizenModal(false);
        fetchData();
        // Refresh stats
        api.get('/api/admin/stats.php').then(response => {
          if (response.data.success) {
            setStats(response.data.stats);
          }
        });
        alert('Citizen created successfully');
      }
      setSubmitting(false);
    } catch (error) {
      setSubmitting(false);
      const errorMsg = error.response?.data?.error || 'Failed to create citizen';
      setErrors({ submit: errorMsg });
    }
  };

  const handleToggleCitizenStatus = async (citizenId, currentStatus) => {
    try {
      await api.put('/api/admin/citizen-status.php', {
        citizen_id: citizenId,
        is_active: !currentStatus
      });
      fetchData();
    } catch (error) {
      console.error('Error updating citizen status:', error);
      alert('Failed to update citizen status');
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone and will also delete their citizen record if it exists.`)) {
      return;
    }
    
    try {
      const response = await api.delete(`/api/admin/user/${userId}.php`);
      if (response.data.success) {
        fetchUsers();
        // Refresh stats
        api.get('/api/admin/stats.php').then(response => {
          if (response.data.success) {
            setStats(response.data.stats);
          }
        });
        alert('User deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(error.response?.data?.error || 'Failed to delete user');
    }
  };

  const handleEditUser = async (user) => {
    try {
      const response = await api.get(`/api/admin/user/${user.id}.php`);
      if (response.data.success) {
        setEditingUser(response.data.user);
        setShowEditUserModal(true);
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
      alert('Failed to load user details');
    }
  };

  const handleUpdateUser = async (values, { setSubmitting, setErrors }) => {
    try {
      const response = await api.put(`/api/admin/user/${editingUser.id}.php`, values);
      if (response.data.success) {
        setShowEditUserModal(false);
        setEditingUser(null);
        fetchUsers();
        alert('User updated successfully');
      }
      setSubmitting(false);
    } catch (error) {
      setSubmitting(false);
      const errorMsg = error.response?.data?.error || 'Failed to update user';
      setErrors({ submit: errorMsg });
    }
  };

  const handleEditCitizen = async (citizen) => {
    try {
      const response = await api.get(`/api/admin/citizen.php?citizen_id=${citizen.citizen_id}`);
      if (response.data.success) {
        setEditingCitizen(response.data.citizen);
        setShowEditCitizenModal(true);
      }
    } catch (error) {
      console.error('Error fetching citizen details:', error);
      alert('Failed to load citizen details');
    }
  };

  const handleUpdateCitizen = async (values, { setSubmitting, setErrors }) => {
    try {
      const response = await api.put(`/api/admin/citizen.php?citizen_id=${editingCitizen.citizen_id}`, values);
      if (response.data.success) {
        setShowEditCitizenModal(false);
        setEditingCitizen(null);
        fetchData();
        alert('Citizen updated successfully');
      }
      setSubmitting(false);
    } catch (error) {
      setSubmitting(false);
      const errorMsg = error.response?.data?.error || 'Failed to update citizen';
      setErrors({ submit: errorMsg });
    }
  };

  const handleDeleteCitizen = async (citizenId, citizenName) => {
    if (!window.confirm(`Are you sure you want to delete citizen "${citizenName}"? This action cannot be undone.`)) {
      return;
    }
    
    try {
      const response = await api.delete(`/api/admin/citizen.php?citizen_id=${citizenId}`);
      if (response.data.success) {
        fetchData();
        // Refresh stats
        api.get('/api/admin/stats.php').then(response => {
          if (response.data.success) {
            setStats(response.data.stats);
          }
        });
        alert('Citizen deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting citizen:', error);
      alert(error.response?.data?.error || 'Failed to delete citizen');
    }
  };

  const handleViewIDCard = async (citizen) => {
    try {
      // If citizen object already has all needed data, use it directly
      // Otherwise fetch full citizen data
      if (citizen.citizen_id && citizen.full_name && citizen.date_of_birth) {
        const response = await api.get(`/api/admin/citizen.php?citizen_id=${citizen.citizen_id}`);
        if (response.data.success) {
          setViewingCitizen(response.data.citizen);
          setShowViewIDCardModal(true);
        }
      } else {
        setViewingCitizen(citizen);
        setShowViewIDCardModal(true);
      }
    } catch (error) {
      console.error('Error fetching citizen details:', error);
      alert('Failed to load citizen ID card');
    }
  };

  const handleViewUserIDCard = async (user) => {
    if (!user.citizen_id) {
      alert('This user does not have a citizen ID card');
      return;
    }
    try {
      const response = await api.get(`/api/admin/citizen.php?citizen_id=${user.citizen_id}`);
      if (response.data.success) {
        setViewingCitizen(response.data.citizen);
        setShowViewIDCardModal(true);
      }
    } catch (error) {
      console.error('Error fetching citizen details:', error);
      alert('Failed to load citizen ID card');
    }
  };

  return (
    <div className={`admin-dashboard-new ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Top Header */}
      <header className="admin-header-new">
        <div className="header-left-new">
          <div className="header-logo-new">
            <img src={logoImage} alt="Logo" className="header-logo-img-new" />
            <div className="header-logo-text-new">
              <h1>Citizen System</h1>
              <p>Government Citizen Management Platform</p>
            </div>
          </div>
        </div>
        <div className="header-right-new">
          <div className="notification-icon-new">🔔</div>
          <div className="header-user-new">
            <div className="user-info-new">
              <div className="user-name-new">{user?.username || 'Admin'}</div>
              <div className="user-role-new">Admin Dashboard</div>
            </div>
            <div className="user-avatar-new">
              <div className="avatar-placeholder-new">{user?.username?.charAt(0).toUpperCase()}</div>
            </div>
            <div className="dropdown-arrow-new">▼</div>
          </div>
        </div>
      </header>

      <div className="admin-layout-new">
        {/* Left Sidebar */}
        <aside className="admin-sidebar-new">
          <div className="sidebar-profile-card-new">
            <div className="profile-avatar-new">
              <div className="avatar-placeholder-large-new">{user?.username?.charAt(0).toUpperCase()}</div>
            </div>
            <div className="profile-name-new">{user?.username || 'Admin'}</div>
            <div className="profile-role-new">Administrator</div>
          </div>

          <nav className="sidebar-nav-new">
            <button 
              className={`nav-item-new ${activeSection === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveSection('dashboard')}
            >
              <span className="nav-icon-new">🏠</span>
              <span className="nav-text-new">Dashboard</span>
            </button>
            <button 
              className={`nav-item-new ${activeSection === 'manage-citizens' ? 'active' : ''}`}
              onClick={() => setActiveSection('manage-citizens')}
            >
              <span className="nav-icon-new">👥</span>
              <span className="nav-text-new">Manage Citizens</span>
            </button>
            <button 
              className={`nav-item-new ${activeSection === 'id-cards' ? 'active' : ''}`}
              onClick={() => setActiveSection('id-cards')}
            >
              <span className="nav-icon-new">🆔</span>
              <span className="nav-text-new">Citizen ID Cards</span>
            </button>
            <button 
              className={`nav-item-new ${activeSection === 'user-management' ? 'active' : ''}`}
              onClick={() => setActiveSection('user-management')}
            >
              <span className="nav-icon-new">👤</span>
              <span className="nav-text-new">User Management</span>
            </button>
            <button 
              className={`nav-item-new ${activeSection === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveSection('settings')}
            >
              <span className="nav-icon-new">⚙️</span>
              <span className="nav-text-new">System Settings</span>
            </button>
            <button 
              className="nav-item-new logout-new"
              onClick={handleLogout}
            >
              <span className="nav-icon-new">🔌</span>
              <span className="nav-text-new">Logout</span>
            </button>
          </nav>

          <div className="sidebar-logo-new">
            <img src={logoImage} alt="Logo" className="sidebar-logo-img-new" />
          </div>
        </aside>

        {/* Main Content */}
        <main className="admin-main-new">
          <div className="welcome-section-new">
            <h2>Welcome, {user?.username || 'Admin'}!</h2>
            <p>Here you can manage citizen records, user accounts, and system settings.</p>
          </div>

          {/* Statistics Cards - Show for dashboard and manage-citizens */}
          {(activeSection === 'dashboard' || activeSection === 'manage-citizens') && (
            <div className="stats-grid-new">
              <div className="stat-card-new">
                <div className="stat-icon-new">🆔</div>
                <div className="stat-content-new">
                  <div className="stat-label-new">Citizens Registered</div>
                  <div className="stat-value-new">ID {stats.total_citizens.toLocaleString()}</div>
                </div>
              </div>
              <div className="stat-card-new">
                <div className="stat-icon-new">✔</div>
                <div className="stat-content-new">
                  <div className="stat-label-new">Active Citizens</div>
                  <div className="stat-value-new">✔ {stats.active_citizens.toLocaleString()}</div>
                </div>
              </div>
              <div className="stat-card-new">
                <div className="stat-icon-new">👥</div>
                <div className="stat-content-new">
                  <div className="stat-label-new">Administrators</div>
                  <div className="stat-value-new">👥 {stats.total_admins}</div>
                </div>
              </div>
              <div className="stat-card-new">
                <div className="stat-icon-new">🔑</div>
                <div className="stat-content-new">
                  <div className="stat-label-new">Regular Users</div>
                  <div className="stat-value-new">🔑 {stats.total_users}</div>
                </div>
              </div>
            </div>
          )}

          {/* Manage Citizens Section */}
          {activeSection === 'manage-citizens' && (
          <div className="manage-citizens-section-new">
            <div className="section-header-new">
              <h3>Manage Citizens</h3>
              <button className="btn-add-new" onClick={() => setShowAddCitizenModal(true)}>Add New Citizen</button>
            </div>

            <div className="search-bar-new">
              <span className="search-icon-new">🔍</span>
              <input
                type="text"
                className="search-input-new"
                placeholder="Citizen ID, Name or Phone Number"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {loading ? (
              <div className="loading-new">Loading...</div>
            ) : (
              <>
                <div className="table-container-new">
                  <table className="citizens-table-new">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Sex</th>
                        <th>Date of Birth</th>
                        <th>Registration Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {citizens.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="table-empty-new">No citizens found</td>
                        </tr>
                      ) : (
                        citizens.map((citizen) => (
                          <tr key={citizen.citizen_id}>
                            <td>
                              <div className="citizen-id-badge-new">{citizen.citizen_id.substring(0, 1)}</div>
                            </td>
                            <td>{citizen.full_name}</td>
                            <td>{citizen.sex === 'male' ? 'Male' : citizen.sex === 'female' ? 'Female' : citizen.sex}</td>
                            <td>{formatDate(citizen.date_of_birth)}</td>
                            <td>{formatDate(citizen.registration_date)}</td>
                            <td>
                              <span className={`status-badge-new ${citizen.is_active ? 'active' : 'inactive'}`}>
                                {citizen.is_active ? '✓ Active' : '✗ Inactive'}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                <button
                                  className="btn btn-primary"
                                  onClick={() => handleViewIDCard(citizen)}
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                >
                                  View ID Card
                                </button>
                                <button
                                  className="btn btn-secondary"
                                  onClick={() => handleEditCitizen(citizen)}
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn btn-danger"
                                  onClick={() => handleDeleteCitizen(citizen.citizen_id, citizen.full_name)}
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="pagination-new">
                  <div className="pagination-info-new">
                    Showing {citizens.length > 0 ? (currentPage - 1) * pagination.limit + 1 : 0} to {Math.min(currentPage * pagination.limit, pagination.total)} of {pagination.total} entries
                  </div>
                  <div className="pagination-controls-new">
                    <select 
                      className="pagination-select-new"
                      value={pagination.limit}
                      onChange={(e) => {
                        setPagination({ ...pagination, limit: parseInt(e.target.value) });
                        setCurrentPage(1);
                      }}
                    >
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                    </select>
                    <button 
                      className="pagination-btn-new"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      &lt;
                    </button>
                    {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          className={`pagination-btn-new ${currentPage === pageNum ? 'active' : ''}`}
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button 
                      className="pagination-btn-new"
                      disabled={currentPage >= pagination.pages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    >
                      &gt;
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          )}

          {/* Citizen ID Cards Section */}
          {activeSection === 'id-cards' && (
          <div className="manage-citizens-section-new">
            <div className="section-header-new">
              <div>
                <h3>Citizen ID Cards</h3>
                <p style={{ fontSize: '14px', color: '#64748b', margin: '5px 0 0 0' }}>
                  View and download citizen ID cards
                </p>
              </div>
            </div>

            <div className="search-bar-new">
              <span className="search-icon-new">🔍</span>
              <input
                type="text"
                className="search-input-new"
                placeholder="Search by Citizen ID, Name or Phone Number"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {loading ? (
              <div className="loading-new">Loading...</div>
            ) : (
              <>
                {citizens.length === 0 ? (
                  <div className="table-empty-new">No citizens found</div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                    gap: '20px',
                    marginBottom: '25px'
                  }}>
                    {citizens.map((citizen) => (
                      <div key={citizen.citizen_id} style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        padding: '20px',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        border: '1px solid #e2e8f0',
                        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                      }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '15px'
                        }}>
                          <div>
                            <div style={{
                              fontSize: '18px',
                              fontWeight: '600',
                              color: '#1e293b',
                              marginBottom: '5px'
                            }}>
                              {citizen.full_name}
                            </div>
                            <div style={{
                              fontSize: '14px',
                              color: '#64748b',
                              marginBottom: '3px'
                            }}>
                              ID: {citizen.citizen_id}
                            </div>
                            <div style={{
                              fontSize: '12px',
                              color: '#94a3b8'
                            }}>
                              {citizen.sex === 'male' ? 'Male' : citizen.sex === 'female' ? 'Female' : citizen.sex} • DOB: {formatDate(citizen.date_of_birth)}
                            </div>
                          </div>
                          <span className={`status-badge-new ${citizen.is_active ? 'active' : 'inactive'}`}>
                            {citizen.is_active ? '✓ Active' : '✗ Inactive'}
                          </span>
                        </div>

                        {/* ID Card Preview */}
                        <div style={{
                          backgroundColor: '#f8fafc',
                          borderRadius: '8px',
                          padding: '15px',
                          marginBottom: '15px',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          minHeight: '200px',
                          border: '1px solid #e2e8f0'
                        }}>
                          <div id={`id-card-${citizen.citizen_id}`} style={{ transform: 'scale(0.6)', transformOrigin: 'top center' }}>
                            <CitizenIDCard citizen={citizen} />
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{
                          display: 'flex',
                          gap: '10px',
                          flexWrap: 'wrap'
                        }}>
                          <button
                            className="btn btn-primary"
                            onClick={() => handleViewIDCard(citizen)}
                            style={{
                              padding: '8px 16px',
                              fontSize: '14px',
                              flex: '1',
                              minWidth: '120px'
                            }}
                          >
                            👁️ View Card
                          </button>
                          <DownloadPDFButton
                            citizen={citizen}
                            fileName={`Citizen_ID_${citizen.citizen_id}.pdf`}
                            elementId={`id-card-${citizen.citizen_id}`}
                            buttonStyle={{
                              padding: '8px 16px',
                              fontSize: '14px',
                              flex: '1',
                              minWidth: '120px'
                            }}
                            compact
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pagination-new">
                  <div className="pagination-info-new">
                    Showing {citizens.length > 0 ? (currentPage - 1) * pagination.limit + 1 : 0} to {Math.min(currentPage * pagination.limit, pagination.total)} of {pagination.total} entries
                  </div>
                  <div className="pagination-controls-new">
                    <select 
                      className="pagination-select-new"
                      value={pagination.limit}
                      onChange={(e) => {
                        setPagination({ ...pagination, limit: parseInt(e.target.value) });
                        setCurrentPage(1);
                      }}
                    >
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                    </select>
                    <button 
                      className="pagination-btn-new"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    >
                      &lt;
                    </button>
                    {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          className={`pagination-btn-new ${currentPage === pageNum ? 'active' : ''}`}
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button 
                      className="pagination-btn-new"
                      disabled={currentPage >= pagination.pages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    >
                      &gt;
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          )}

          {/* User Management Section */}
          {activeSection === 'user-management' && (
          <div className="manage-citizens-section-new">
            <div className="section-header-new">
              <h3>User Management</h3>
            </div>

            <div className="search-bar-new">
              <span className="search-icon-new">🔍</span>
              <input
                type="text"
                className="search-input-new"
                placeholder="Search by username, email, or name"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
              />
            </div>

            {usersLoading ? (
              <div className="loading-new">Loading...</div>
            ) : (
              <div className="table-container-new">
                <table className="citizens-table-new">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Citizen ID</th>
                      <th>Full Name</th>
                      <th>Registered</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="table-empty-new">No users found</td>
                      </tr>
                    ) : (
                      users.map((usr) => (
                        <tr key={usr.id}>
                          <td>{usr.id}</td>
                          <td>{usr.username}</td>
                          <td>{usr.email}</td>
                          <td>
                            <span className={`status-badge-new ${usr.role === 'admin' ? 'active' : ''}`}>
                              {usr.role === 'admin' ? '👑 Admin' : '👤 User'}
                            </span>
                          </td>
                          <td>{usr.citizen_id || '-'}</td>
                          <td>{usr.full_name || '-'}</td>
                          <td>{formatDate(usr.created_at)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              {usr.citizen_id ? (
                                <button
                                  className="btn btn-primary"
                                  onClick={() => handleViewUserIDCard(usr)}
                                  style={{ padding: '6px 12px', fontSize: '12px' }}
                                >
                                  View ID Card
                                </button>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: '12px' }}>No ID Card</span>
                              )}
                              <button
                                className="btn btn-secondary"
                                onClick={() => handleEditUser(usr)}
                                style={{ padding: '6px 12px', fontSize: '12px' }}
                              >
                                Edit
                              </button>
                              <button
                                className="btn btn-danger"
                                onClick={() => handleDeleteUser(usr.id, usr.username)}
                                style={{ padding: '6px 12px', fontSize: '12px' }}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          )}

          {/* Settings Section */}
          {activeSection === 'settings' && (
          <div className="manage-citizens-section-new">
            <div className="section-header-new">
              <h3>System Settings</h3>
            </div>
            <div className="settings-content-new">
              <div className="setting-item-new">
                <div className="setting-info-new">
                  <h4 className="setting-title-new">Dark Mode</h4>
                  <p className="setting-description-new">Toggle between dark and light theme</p>
                </div>
                <div className="toggle-switch-new">
                  <input
                    type="checkbox"
                    id="darkModeToggle"
                    checked={isDarkMode}
                    onChange={toggleDarkMode}
                    className="toggle-input-new"
                  />
                  <label htmlFor="darkModeToggle" className="toggle-label-new">
                    <span className="toggle-slider-new"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
          )}
        </main>

        {/* Right Panel */}
        <aside className="admin-panel-new">
          {/* Latest Registrations */}
          <div className="panel-section-new">
            <div className="panel-header-new">
              <span className="panel-icon-new">📋</span>
              <h4>Latest Registrations</h4>
            </div>
            <div className="panel-content-new">
              {latestRegistrations.length === 0 ? (
                <div className="panel-empty-new">No recent registrations</div>
              ) : (
                latestRegistrations.map((reg, index) => {
                  const getProfilePictureUrl = (profilePicture) => {
                    if (!profilePicture) return null;
                    if (profilePicture.startsWith('http')) return profilePicture;
                    if (profilePicture.startsWith('/CITIZENSYSTEM/backend/api/image.php')) {
                      return `http://localhost${profilePicture}`;
                    }
                    return `http://localhost/CITIZENSYSTEM/backend/api/image.php?file=${profilePicture.split('/').pop()}`;
                  };
                  
                  return (
                    <div key={index} className="panel-item-new">
                      <div className="panel-item-avatar-new">
                        {reg.profile_picture ? (
                          <img 
                            src={getProfilePictureUrl(reg.profile_picture)} 
                            alt={reg.full_name}
                            className="panel-avatar-img-new"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              const placeholder = e.target.parentNode.querySelector('.panel-avatar-placeholder-new');
                              if (placeholder) placeholder.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div 
                          className="panel-avatar-placeholder-new"
                          style={{ display: reg.profile_picture ? 'none' : 'flex' }}
                        >
                          {reg.sex === 'male' ? '👨' : reg.sex === 'female' ? '👩' : '👤'}
                        </div>
                      </div>
                      <div className="panel-item-content-new">
                        <div className="panel-item-name-new">{reg.full_name}</div>
                        <div className="panel-item-date-new">{reg.formatted_date || formatDate(reg.created_at)}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Admin Activities */}
          <div className="panel-section-new">
            <div className="panel-header-new">
              <span className="panel-icon-new">👥</span>
              <h4>Admin Activities</h4>
            </div>
            <div className="panel-content-new">
              {adminActivities.length === 0 ? (
                <div className="panel-empty-new">No recent activities</div>
              ) : (
                adminActivities.map((activity, index) => (
                  <div key={index} className="panel-item-new">
                    <div className="panel-item-avatar-new">👨</div>
                    <div className="panel-item-content-new">
                      <div className="panel-item-name-new">{activity.admin_username || 'Admin'}</div>
                      <div className="panel-item-action-new">{activity.action || 'Updated a citizen record'}</div>
                      <div className="panel-item-date-new">{activity.relative_time || activity.formatted_date || formatDate(activity.updated_at)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Add Citizen Modal */}
      {showAddCitizenModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }} onClick={() => setShowAddCitizenModal(false)}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Add New Citizen</h2>
            <Formik
              initialValues={{
                user_id: '',
                full_name: '',
                sex: '',
                date_of_birth: '',
                marital_status: 'single',
                phone_number: '',
                address: '',
                mother_name: '',
                registration_date: new Date().toISOString().split('T')[0],
                expiration_date: new Date(new Date().setFullYear(new Date().getFullYear() + 10)).toISOString().split('T')[0]
              }}
              validationSchema={CreateCitizenSchema}
              onSubmit={handleCreateCitizen}
            >
              {({ isSubmitting, errors }) => (
                <Form>
                  {errors.submit && <div className="alert alert-error">{errors.submit}</div>}
                  
                  <div className="form-group">
                    <label className="form-label" htmlFor="user_id">User *</label>
                    <Field as="select" name="user_id" id="user_id" className="form-select">
                      <option value="">Select a user</option>
                      {availableUsers.map(u => (
                        <option key={u.id} value={u.id}>{u.username} ({u.email})</option>
                      ))}
                    </Field>
                    <ErrorMessage name="user_id" component="div" className="form-error" />
                    {availableUsers.length === 0 && (
                      <div style={{ color: '#64748b', fontSize: '14px', marginTop: '5px' }}>
                        All users already have citizen records. Please create a new user first.
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="full_name">Full Name *</label>
                    <Field type="text" name="full_name" id="full_name" className="form-input" placeholder="Enter full name" />
                    <ErrorMessage name="full_name" component="div" className="form-error" />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="sex">Sex *</label>
                      <Field as="select" name="sex" id="sex" className="form-select">
                        <option value="">Select sex</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </Field>
                      <ErrorMessage name="sex" component="div" className="form-error" />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="marital_status">Marital Status *</label>
                      <Field as="select" name="marital_status" id="marital_status" className="form-select">
                        <option value="single">Single</option>
                        <option value="married">Married</option>
                        <option value="divorced">Divorced</option>
                        <option value="widowed">Widowed</option>
                      </Field>
                      <ErrorMessage name="marital_status" component="div" className="form-error" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="date_of_birth">Date of Birth *</label>
                    <Field type="date" name="date_of_birth" id="date_of_birth" className="form-input" />
                    <ErrorMessage name="date_of_birth" component="div" className="form-error" />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="phone_number">Phone Number</label>
                    <Field type="tel" name="phone_number" id="phone_number" className="form-input" placeholder="Enter phone number" />
                    <ErrorMessage name="phone_number" component="div" className="form-error" />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="address">Address</label>
                    <Field as="textarea" name="address" id="address" className="form-input" rows="3" placeholder="Enter address" />
                    <ErrorMessage name="address" component="div" className="form-error" />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="mother_name">Mother's Name</label>
                    <Field type="text" name="mother_name" id="mother_name" className="form-input" placeholder="Enter mother's name" />
                    <ErrorMessage name="mother_name" component="div" className="form-error" />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="registration_date">Registration Date *</label>
                      <Field type="date" name="registration_date" id="registration_date" className="form-input" />
                      <ErrorMessage name="registration_date" component="div" className="form-error" />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="expiration_date">Expiration Date *</label>
                      <Field type="date" name="expiration_date" id="expiration_date" className="form-input" />
                      <ErrorMessage name="expiration_date" component="div" className="form-error" />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowAddCitizenModal(false)} disabled={isSubmitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Creating...' : 'Create Citizen'}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && editingUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }} onClick={() => { setShowEditUserModal(false); setEditingUser(null); }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '700px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Edit User: {editingUser.username}</h2>
            <Formik
              initialValues={{
                email: editingUser.email || '',
                full_name: editingUser.full_name || '',
                sex: editingUser.sex || '',
                date_of_birth: editingUser.date_of_birth || '',
                marital_status: editingUser.marital_status || 'single',
                phone_number: editingUser.phone_number || '',
                address: editingUser.address || '',
                mother_name: editingUser.mother_name || ''
              }}
              validationSchema={EditUserSchema}
              onSubmit={handleUpdateUser}
            >
              {({ isSubmitting, errors }) => (
                <Form>
                  {errors.submit && <div className="alert alert-error">{errors.submit}</div>}
                  
                  <div className="form-group">
                    <label className="form-label" htmlFor="email">Email *</label>
                    <Field type="email" name="email" id="email" className="form-input" />
                    <ErrorMessage name="email" component="div" className="form-error" />
                  </div>

                  {editingUser.citizen_id && (
                    <>
                      <div className="form-group">
                        <label className="form-label" htmlFor="full_name">Full Name</label>
                        <Field type="text" name="full_name" id="full_name" className="form-input" />
                        <ErrorMessage name="full_name" component="div" className="form-error" />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label" htmlFor="sex">Sex</label>
                          <Field as="select" name="sex" id="sex" className="form-select">
                            <option value="">Select sex</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </Field>
                          <ErrorMessage name="sex" component="div" className="form-error" />
                        </div>

                        <div className="form-group">
                          <label className="form-label" htmlFor="marital_status">Marital Status</label>
                          <Field as="select" name="marital_status" id="marital_status" className="form-select">
                            <option value="single">Single</option>
                            <option value="married">Married</option>
                            <option value="divorced">Divorced</option>
                            <option value="widowed">Widowed</option>
                          </Field>
                          <ErrorMessage name="marital_status" component="div" className="form-error" />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="date_of_birth">Date of Birth</label>
                        <Field type="date" name="date_of_birth" id="date_of_birth" className="form-input" />
                        <ErrorMessage name="date_of_birth" component="div" className="form-error" />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="phone_number">Phone Number</label>
                        <Field type="tel" name="phone_number" id="phone_number" className="form-input" />
                        <ErrorMessage name="phone_number" component="div" className="form-error" />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="address">Address</label>
                        <Field as="textarea" name="address" id="address" className="form-input" rows="3" />
                        <ErrorMessage name="address" component="div" className="form-error" />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="mother_name">Mother's Name</label>
                        <Field type="text" name="mother_name" id="mother_name" className="form-input" />
                        <ErrorMessage name="mother_name" component="div" className="form-error" />
                      </div>
                    </>
                  )}

                  <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => { setShowEditUserModal(false); setEditingUser(null); }} disabled={isSubmitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Updating...' : 'Update User'}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* Edit Citizen Modal */}
      {showEditCitizenModal && editingCitizen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }} onClick={() => { setShowEditCitizenModal(false); setEditingCitizen(null); }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '700px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Edit Citizen: {editingCitizen.full_name}</h2>
            <Formik
              initialValues={{
                full_name: editingCitizen.full_name || '',
                sex: editingCitizen.sex || '',
                date_of_birth: editingCitizen.date_of_birth || '',
                marital_status: editingCitizen.marital_status || 'single',
                phone_number: editingCitizen.phone_number || '',
                address: editingCitizen.address || '',
                mother_name: editingCitizen.mother_name || '',
                registration_date: editingCitizen.registration_date || '',
                expiration_date: editingCitizen.expiration_date || ''
              }}
              validationSchema={EditCitizenSchema}
              onSubmit={handleUpdateCitizen}
            >
              {({ isSubmitting, errors }) => (
                <Form>
                  {errors.submit && <div className="alert alert-error">{errors.submit}</div>}
                  
                  <div className="form-group">
                    <label className="form-label" htmlFor="full_name">Full Name *</label>
                    <Field type="text" name="full_name" id="full_name" className="form-input" />
                    <ErrorMessage name="full_name" component="div" className="form-error" />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="sex">Sex *</label>
                      <Field as="select" name="sex" id="sex" className="form-select">
                        <option value="">Select sex</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </Field>
                      <ErrorMessage name="sex" component="div" className="form-error" />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="marital_status">Marital Status *</label>
                      <Field as="select" name="marital_status" id="marital_status" className="form-select">
                        <option value="single">Single</option>
                        <option value="married">Married</option>
                        <option value="divorced">Divorced</option>
                        <option value="widowed">Widowed</option>
                      </Field>
                      <ErrorMessage name="marital_status" component="div" className="form-error" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="date_of_birth">Date of Birth *</label>
                    <Field type="date" name="date_of_birth" id="date_of_birth" className="form-input" />
                    <ErrorMessage name="date_of_birth" component="div" className="form-error" />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="phone_number">Phone Number</label>
                    <Field type="tel" name="phone_number" id="phone_number" className="form-input" />
                    <ErrorMessage name="phone_number" component="div" className="form-error" />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="address">Address</label>
                    <Field as="textarea" name="address" id="address" className="form-input" rows="3" />
                    <ErrorMessage name="address" component="div" className="form-error" />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="mother_name">Mother's Name</label>
                    <Field type="text" name="mother_name" id="mother_name" className="form-input" />
                    <ErrorMessage name="mother_name" component="div" className="form-error" />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="registration_date">Registration Date *</label>
                      <Field type="date" name="registration_date" id="registration_date" className="form-input" />
                      <ErrorMessage name="registration_date" component="div" className="form-error" />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="expiration_date">Expiration Date *</label>
                      <Field type="date" name="expiration_date" id="expiration_date" className="form-input" />
                      <ErrorMessage name="expiration_date" component="div" className="form-error" />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => { setShowEditCitizenModal(false); setEditingCitizen(null); }} disabled={isSubmitting}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Updating...' : 'Update Citizen'}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* View ID Card Modal */}
      {showViewIDCardModal && viewingCitizen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }} onClick={() => { setShowViewIDCardModal(false); setViewingCitizen(null); }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{ margin: 0 }}>Citizen ID Card</h2>
              <div style={{ display: 'flex', gap: '10px' }}>
                <DownloadPDFButton 
                  citizen={viewingCitizen}
                  fileName={`Citizen_ID_${viewingCitizen.citizen_id}.pdf`}
                />
                <button
                  className="btn btn-secondary"
                  onClick={() => { setShowViewIDCardModal(false); setViewingCitizen(null); }}
                  style={{ padding: '8px 16px' }}
                >
                  Close
                </button>
              </div>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '300px',
              padding: '20px',
              backgroundColor: '#f8fafc',
              borderRadius: '8px'
            }}>
              <div id="admin-citizen-id-card-element">
                <CitizenIDCard citizen={viewingCitizen} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
