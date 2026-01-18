import React from 'react';
import { Link } from 'react-router-dom';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      <header className="about-header">
        <div className="about-container">
          <Link to="/" className="back-link">← Back to Home</Link>
          <h1>About Citizen System</h1>
        </div>
      </header>

      <main className="about-main">
        <div className="about-container">
          <section className="about-section">
            <h2>Overview</h2>
            <p>
              Citizen System is a comprehensive government platform designed to manage 
              citizen information, generate official identification cards, and maintain 
              secure government records. Our system serves the Federal Republic of Somalia 
              and provides efficient citizen management services.
            </p>
          </section>

          <section className="about-section">
            <h2>Mission</h2>
            <p>
              To provide a secure, efficient, and user-friendly platform for citizen 
              registration and identification management, ensuring accurate record-keeping 
              and easy access to citizen information for government services.
            </p>
          </section>

          <section className="about-section">
            <h2>Features</h2>
            <ul className="about-features">
              <li>Secure citizen registration and authentication</li>
              <li>Automatic Citizen ID generation</li>
              <li>Digital Citizen ID card display</li>
              <li>Comprehensive citizen profile management</li>
              <li>Admin dashboard for user management</li>
              <li>Status management (Active/Inactive)</li>
              <li>Profile picture upload</li>
              <li>Search and filter capabilities</li>
            </ul>
          </section>

          <section className="about-section">
            <h2>Technology</h2>
            <p>
              Built with modern web technologies including React for the frontend, 
              PHP with MySQL for the backend, and secure authentication using JWT tokens. 
              The system follows best practices for security, performance, and user experience.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default About;

