import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import CitizenIDCard from '../components/CitizenIDCard';
import CitizenRegistrationForm from '../components/CitizenRegistrationForm';
import EditProfileForm from '../components/EditProfileForm';
import logoImage from '../image/logo.png';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [citizen, setCitizen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCitizenProfile();
  }, []);

  const fetchCitizenProfile = async () => {
    try {
      const response = await api.get('/api/citizen/profile.php');
      if (response.data.success) {
        setCitizen(response.data.citizen);
      }
      setLoading(false);
    } catch (error) {
      if (error.response?.status === 404) {
        setShowRegistrationForm(true);
      }
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleRegistrationSuccess = (citizenData) => {
    setCitizen(citizenData);
    setShowRegistrationForm(false);
    setError('');
    setActiveSection('dashboard');
  };

  const handleUpdateSuccess = (updatedCitizen) => {
    setCitizen(updatedCitizen);
    setShowEditForm(false);
    setError('');
    setActiveSection('dashboard');
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <div className="header-logo">
            <img src={logoImage} alt="Logo" className="header-logo-img" />
            <div className="header-logo-text">
              <h1>Citizen System</h1>
              <p>Government Citizen Management Platform</p>
            </div>
          </div>
        </div>
        <div className="header-right">
          <div className="header-user">
            <div className="notification-icon">🔔</div>
            <div className="user-info">
              <div className="user-name">{citizen?.full_name || user?.username}</div>
              <div className="user-role">Citizen Dashboard</div>
            </div>
            <div className="user-avatar">
              {citizen?.profile_picture ? (
                <img 
                  src={citizen.profile_picture.startsWith('http') 
                    ? citizen.profile_picture 
                    : citizen.profile_picture.startsWith('/CITIZENSYSTEM/backend/api/image.php')
                    ? `http://localhost${citizen.profile_picture}`
                    : `http://localhost/CITIZENSYSTEM/backend/api/image.php?file=${citizen.profile_picture.split('/').pop()}`} 
                  alt="Avatar"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const placeholder = document.createElement('div');
                    placeholder.className = 'avatar-placeholder';
                    placeholder.textContent = user?.username?.charAt(0).toUpperCase();
                    e.target.parentNode.appendChild(placeholder);
                  }}
                />
              ) : (
                <div className="avatar-placeholder">{user?.username?.charAt(0).toUpperCase()}</div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard-layout">
        {/* Sidebar */}
        <aside className="dashboard-sidebar">
          <div className="sidebar-profile-card">
            <div className="profile-avatar-large">
              {citizen?.profile_picture ? (
                <img 
                  src={citizen.profile_picture.startsWith('http') 
                    ? citizen.profile_picture 
                    : citizen.profile_picture.startsWith('/CITIZENSYSTEM/backend/api/image.php')
                    ? `http://localhost${citizen.profile_picture}`
                    : `http://localhost/CITIZENSYSTEM/backend/api/image.php?file=${citizen.profile_picture.split('/').pop()}`} 
                  alt="Profile"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const placeholder = document.createElement('div');
                    placeholder.className = 'avatar-placeholder-large';
                    placeholder.textContent = user?.username?.charAt(0).toUpperCase();
                    e.target.parentNode.appendChild(placeholder);
                  }}
                />
              ) : (
                <div className="avatar-placeholder-large">{user?.username?.charAt(0).toUpperCase()}</div>
              )}
            </div>
            <div className="profile-name">{citizen?.full_name || user?.username}</div>
            <div className={`profile-status ${citizen?.is_active !== false ? 'active' : 'inactive'}`}>
              {citizen?.is_active !== false ? 'Active' : 'Inactive'}
            </div>
          </div>

          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveSection('dashboard')}
            >
              <span className="nav-icon">🏠</span>
              <span className="nav-text">Dashboard</span>
            </button>
            <button 
              className={`nav-item ${activeSection === 'profile' ? 'active' : ''}`}
              onClick={() => {
                setActiveSection('profile');
                setShowEditForm(true);
              }}
            >
              <span className="nav-icon">👤</span>
              <span className="nav-text">My Profile</span>
            </button>
            <button 
              className={`nav-item ${activeSection === 'records' ? 'active' : ''}`}
              onClick={() => setActiveSection('records')}
            >
              <span className="nav-icon">👥</span>
              <span className="nav-text">Citizen Records</span>
            </button>
            <div className="nav-divider"></div>
            <button className="nav-item" onClick={handleLogout}>
              <span className="nav-icon">🔌</span>
              <span className="nav-text">Logout</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <img src={logoImage} alt="Logo" className="sidebar-logo" />
          </div>
        </aside>

        {/* Main Content */}
        <main className="dashboard-main">
          {error && <div className="alert alert-error">{error}</div>}

          {!citizen && !showRegistrationForm && (
            <div className="welcome-section">
              <h2>Welcome to Your Dashboard</h2>
              <p>Complete your citizen registration to get your Citizen ID</p>
              <button
                onClick={() => setShowRegistrationForm(true)}
                className="btn btn-primary"
              >
                Register Citizen Profile
              </button>
            </div>
          )}

          {showRegistrationForm && !citizen && (
            <CitizenRegistrationForm
              onSuccess={handleRegistrationSuccess}
              onCancel={() => setShowRegistrationForm(false)}
            />
          )}

          {showEditForm && citizen && (
            <EditProfileForm
              citizen={citizen}
              onSuccess={handleUpdateSuccess}
              onCancel={() => {
                setShowEditForm(false);
                setActiveSection('dashboard');
              }}
            />
          )}

          {citizen && !showEditForm && activeSection === 'dashboard' && (
            <div className="dashboard-content">
              {/* Welcome Section */}
              <div className="welcome-section">
                <h2>Welcome, {citizen.full_name.split(' ')[0]}!</h2>
                <p>Here you can manage your citizen information and view your Citizen ID card.</p>
              </div>

              {/* Summary Cards */}
              <div className="summary-cards">
                <div className="summary-card card-purple">
                  <div className="card-icon">🆔</div>
                  <div className="card-content">
                    <div className="card-label">Citizen ID</div>
                    <div className="card-value">{citizen.citizen_id}</div>
                  </div>
                </div>

                <div className="summary-card card-green">
                  <div className="card-icon">✓</div>
                  <div className="card-content">
                    <div className="card-label">Account Status</div>
                    <div className="card-value">{citizen.is_active !== false ? 'Active' : 'Inactive'}</div>
                  </div>
                </div>

                <div className="summary-card card-purple">
                  <div className="card-icon">👫</div>
                  <div className="card-content">
                    <div className="card-label">Marital Status</div>
                    <div className="card-value">{citizen.marital_status || 'Single'}</div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions">
                <div 
                  className="action-card card-purple"
                  onClick={() => {
                    setShowEditForm(true);
                    setActiveSection('profile');
                  }}
                >
                  <div className="action-icon">👤</div>
                  <div className="action-content">
                    <div className="action-title">Update Profile</div>
                    <div className="action-description">Edit your personal details</div>
                  </div>
                  <div className="action-arrow">✏️</div>
                </div>

                <div 
                  className="action-card card-green"
                  onClick={() => setActiveSection('records')}
                >
                  <div className="action-icon">📄</div>
                  <div className="action-content">
                    <div className="action-title">Manage Records</div>
                    <div className="action-description">View and update citizen records</div>
                  </div>
                  <div className="action-arrow">✏️</div>
                </div>
              </div>

              {/* Citizen ID Card */}
              <div className="id-card-section">
                <div className="id-card-header-actions">
                  <h3>Your Citizen ID Card</h3>
                </div>
                <div id="citizen-id-card-element">
                  <CitizenIDCard citizen={citizen} />
                </div>
              </div>
            </div>
          )}

          {citizen && activeSection === 'records' && !showEditForm && (
            <div className="records-section">
              <h2>Citizen Records</h2>
              <div className="records-content">
                <div className="record-detail">
                  <strong>Full Name:</strong> {citizen.full_name}
                </div>
                <div className="record-detail">
                  <strong>Citizen ID:</strong> {citizen.citizen_id}
                </div>
                <div className="record-detail">
                  <strong>Email:</strong> {citizen.email}
                </div>
                <div className="record-detail">
                  <strong>Sex:</strong> {citizen.sex}
                </div>
                <div className="record-detail">
                  <strong>Date of Birth:</strong> {new Date(citizen.date_of_birth).toLocaleDateString()}
                </div>
                <div className="record-detail">
                  <strong>Marital Status:</strong> {citizen.marital_status}
                </div>
                {citizen.phone_number && (
                  <div className="record-detail">
                    <strong>Phone Number:</strong> {citizen.phone_number}
                  </div>
                )}
                {citizen.address && (
                  <div className="record-detail">
                    <strong>Address:</strong> {citizen.address}
                  </div>
                )}
                {citizen.mother_name && (
                  <div className="record-detail">
                    <strong>Mother's Name:</strong> {citizen.mother_name}
                  </div>
                )}
                <div className="record-detail">
                  <strong>Registration Date:</strong> {new Date(citizen.registration_date).toLocaleDateString()}
                </div>
                <div className="record-detail">
                  <strong>Expiration Date:</strong> {new Date(citizen.expiration_date).toLocaleDateString()}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
