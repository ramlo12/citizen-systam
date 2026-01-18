import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoImage from '../image/logo.png';
import './Home.css';

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="home">
      {/* Header */}
      <header className="home-header">
        <div className="home-container">
          <div className="home-logo">
            <div className="logo-emblem">
              <img 
                src={logoImage} 
                alt="Somali Flag - Jamhuuriyadda Soomaaliya" 
                className="emblem-icon"
              />
            </div>
            <div className="logo-text">
              <h1>Citizen System</h1>
              <p>Government Citizen Management Platform</p>
            </div>
          </div>
          
          <nav className="home-nav">
            <Link to="/" className="nav-link active">Home</Link>
            <Link to="/about" className="nav-link">About</Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn btn-nav">Dashboard</Link>
                {isAdmin && (
                  <Link to="/admin" className="btn btn-nav btn-admin">Admin</Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-nav">Login</Link>
                <Link to="/register" className="btn btn-nav btn-register">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="home-hero-section">
        <div className="home-container">
          <div className="hero-content">
            <div className="hero-text">
              <h2 className="hero-title">Welcome to Citizen System</h2>
              <p className="hero-description">
                A secure and efficient platform for managing citizen information, 
                generating citizen IDs, and maintaining government records.
              </p>
              <div className="hero-buttons">
                {!isAuthenticated ? (
                  <>
                    <Link to="/login" className="btn btn-hero btn-primary">
                      Login
                    </Link>
                    <Link to="/register" className="btn btn-hero btn-success">
                      Register
                    </Link>
                  </>
                ) : (
                  <Link to="/dashboard" className="btn btn-hero btn-primary btn-large">
                    Go to Dashboard
                  </Link>
                )}
              </div>
            </div>
            
            <div className="hero-illustration">
              <div className="illustration-container">
                {/* ID Cards */}
                <div className="id-card-illustration card-1">
                  <div className="card-header-ill">
                    <div className="card-emblem-small"></div>
                    <div className="card-title-small">CITIZEN ID</div>
                  </div>
                  <div className="card-body-ill">
                    <div className="card-photo-ill"></div>
                    <div className="card-info-ill">
                      <div className="info-line"></div>
                      <div className="info-line"></div>
                      <div className="info-line short"></div>
                    </div>
                  </div>
                </div>
                
                <div className="id-card-illustration card-2">
                  <div className="card-header-ill">
                    <div className="card-emblem-small"></div>
                    <div className="card-title-small">CITIZEN ID</div>
                  </div>
                  <div className="card-body-ill">
                    <div className="card-photo-ill"></div>
                    <div className="card-info-ill">
                      <div className="info-line"></div>
                      <div className="info-line"></div>
                      <div className="info-line short"></div>
                    </div>
                  </div>
                </div>
                
                {/* Server/Database Illustration */}
                <div className="server-illustration">
                  <div className="server-unit"></div>
                  <div className="server-unit"></div>
                  <div className="server-unit"></div>
                  <div className="server-unit"></div>
                </div>
                
                {/* Decorative Elements */}
                <div className="decorative-gear"></div>
                <div className="decorative-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="home-features-section">
        <div className="home-container">
          <h2 className="features-title">Features of Citizen System</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <div className="icon-bg icon-purple">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2"/>
                    <path d="M9 9h6v6H9z"/>
                  </svg>
                </div>
              </div>
              <h3 className="feature-title">Citizen ID Generation</h3>
              <p className="feature-description">
                Automatically generate unique citizen identification numbers with 
                comprehensive personal information and official documentation.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <div className="icon-bg icon-blue">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
              </div>
              <h3 className="feature-title">User Management</h3>
              <p className="feature-description">
                Manage user accounts and citizen profiles efficiently with 
                role-based access control and comprehensive administration tools.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <div className="icon-bg icon-green">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <ellipse cx="12" cy="5" rx="9" ry="3"/>
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                  </svg>
                </div>
              </div>
              <h3 className="feature-title">Record Keeping</h3>
              <p className="feature-description">
                Access and update citizen records securely in a centralized database 
                with advanced search, filtering, and reporting capabilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="home-container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>Citizen System</h4>
              <p>Federal Republic of Somalia</p>
              <p>Government Citizen Management Platform</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <Link to="/">Home</Link>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
            <div className="footer-section">
              <h4>Contact</h4>
              <p>Email: info@citizensystem.gov.so</p>
              <p>Phone: +252 1 234 5678</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 Citizen System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
