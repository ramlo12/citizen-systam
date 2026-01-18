import React, { useState } from 'react';
import api from '../utils/api';
import './ProfilePictureUpload.css';

const ProfilePictureUpload = ({ currentPicture, onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match('image.*')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setError('');
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    const fileInput = document.getElementById('profile-picture-input');
    const file = fileInput.files[0];
    
    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('profile_picture', file);

      const response = await api.post('/api/upload.php', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        // Update citizen profile with new picture
        const profileResponse = await api.put('/api/citizen/profile.php', {
          profile_picture: response.data.file_path
        });

        if (profileResponse.data.success) {
          if (onUploadSuccess) {
            onUploadSuccess(response.data.file_path);
          }
          setPreview(null);
          fileInput.value = '';
          setError('');
        }
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const displayPicture = preview || currentPicture;

  return (
    <div className="profile-picture-upload">
      <div className="picture-preview-container">
        {displayPicture ? (
          <img
            src={displayPicture.startsWith('http') 
              ? displayPicture 
              : displayPicture.startsWith('/CITIZENSYSTEM/backend/api/image.php')
              ? `http://localhost${displayPicture}`
              : `http://localhost/CITIZENSYSTEM/backend/api/image.php?file=${displayPicture.split('/').pop()}`}
            alt="Profile"
            className="picture-preview"
            onError={(e) => {
              // Fallback if image fails to load
              e.target.style.display = 'none';
              e.target.nextSibling?.classList?.add('show');
            }}
          />
        ) : (
          <div className="picture-placeholder">
            <span>No Photo</span>
          </div>
        )}
      </div>

      <div className="upload-controls">
        <label htmlFor="profile-picture-input" className="btn btn-secondary">
          Choose File
        </label>
        <input
          type="file"
          id="profile-picture-input"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        {preview && (
          <button
            onClick={handleUpload}
            className="btn btn-primary"
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
    </div>
  );
};

export default ProfilePictureUpload;

