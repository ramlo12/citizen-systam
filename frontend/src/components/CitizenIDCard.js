import React from 'react';
import logoImage from '../image/logo.png';
import somaliFlagImage from '../image/somaliflag.png';
import './CitizenIDCard.css';

const CitizenIDCard = ({ citizen }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="citizen-id-card modern-style">
      {/* Header with Coat of Arms and Title */}
      <div className="id-card-header-new">
        <div className="header-emblem-section">
          <img src={logoImage} alt="Somali Coat of Arms" className="coat-of-arms-img" />
          <div className="header-title-section">
            <h2 className="title-somali">JAMHUURIYADDA FEDERAALKA SOOMAALIYA</h2>
            <h3 className="title-english">FEDERAL REPUBLIC OF SOMALIA</h3>
            <h4 className="title-arabic">جمهورية الصومال الفدرالية</h4>
          </div>
        </div>
        <div className="header-divider"></div>
        <div className="id-card-type-new">
          <p>KAARKA AQOONSIGA | IDENTITY CARD | بطاقة الهوية</p>
        </div>
        {citizen.is_active !== false && (
          <div className="status-badge-new">
            <span className="status-icon">✓</span>
            <span className="status-text">Active</span>
          </div>
        )}
      </div>

      {/* Main Card Body */}
      <div className="id-card-body-new">
        {/* Left Side - Photo and Flag */}
        <div className="id-card-left-new">
          <div className="photo-section">
            <div className="photo-label-top">PHOTO</div>
            <div className="id-card-photo-new">
              {citizen.profile_picture ? (
                <img 
                  src={citizen.profile_picture.startsWith('http') 
                    ? citizen.profile_picture 
                    : citizen.profile_picture.startsWith('/CITIZENSYSTEM/backend/api/image.php')
                    ? `http://localhost${citizen.profile_picture}`
                    : `http://localhost/CITIZENSYSTEM/backend/api/image.php?file=${citizen.profile_picture.split('/').pop()}`} 
                  alt="Profile" 
                  className="profile-image"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const placeholder = e.target.parentNode.querySelector('.photo-placeholder-new');
                    if (placeholder) placeholder.style.display = 'flex';
                  }}
                />
              ) : (
                <div className="photo-placeholder-new">
                  <span>PHOTO</span>
                </div>
              )}
            </div>
          </div>
          <div className="flag-section">
            <img 
              src={somaliFlagImage} 
              alt="Somali Flag" 
              className="somali-flag-img"
            />
          </div>
          {citizen.is_active === false && (
            <div className="status-badge-inactive">
              <span>INACTIVE</span>
            </div>
          )}
        </div>

        {/* Right Side - Information */}
        <div className="id-card-right-new">
          <div className="info-section">
            <div className="info-row-new">
              <span className="info-label-new">ID NUMBER:</span>
              <span className="info-value-new">{citizen.citizen_id}</span>
            </div>
            
            <div className="info-row-new">
              <span className="info-label-new">NAME:</span>
              <span className="info-value-new name-value">{citizen.full_name.toUpperCase()}</span>
            </div>
            
            <div className="info-row-new">
              <span className="info-label-new">SEX:</span>
              <span className="info-value-new">{citizen.sex.toUpperCase()}</span>
            </div>
            
            <div className="info-row-new">
              <span className="info-label-new">DATE OF BIRTH:</span>
              <span className="info-value-new">{formatDate(citizen.date_of_birth)}</span>
            </div>
            
            <div className="info-row-new">
              <span className="info-label-new">DATE OF REGISTRATION:</span>
              <span className="info-value-new">{formatDate(citizen.registration_date)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer with QR Code and Signature */}
      <div className="id-card-footer-new">
        <div className="footer-left">
          <div className="qr-code-placeholder">
            <div className="qr-pattern"></div>
          </div>
        </div>
        <div className="footer-right">
          <div className="signature-area">
            <div className="signature-line-new"></div>
            <div className="signature-label-new">HOLDER'S SIGNATURE</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenIDCard;
