import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../utils/api';
import ProfilePictureUpload from './ProfilePictureUpload';
import './EditProfileForm.css';

const EditProfileSchema = Yup.object().shape({
  full_name: Yup.string().required('Full name is required'),
  sex: Yup.string().required('Sex is required'),
  date_of_birth: Yup.date().required('Date of birth is required'),
  marital_status: Yup.string().required('Marital status is required'),
  phone_number: Yup.string(),
  address: Yup.string(),
  mother_name: Yup.string()
});

const EditProfileForm = ({ citizen, onSuccess, onCancel }) => {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profilePicture, setProfilePicture] = useState(citizen.profile_picture);

  const handleSubmit = async (values, { setSubmitting }) => {
    setError('');
    setSuccess('');

    try {
      const response = await api.put('/api/citizen/profile.php', values);
      
      if (response.data.success) {
        setSuccess('Profile updated successfully');
        if (onSuccess) {
          onSuccess(response.data.citizen);
        }
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to update profile');
      setSubmitting(false);
    }
  };

  const handlePictureUpload = (newPicture) => {
    setProfilePicture(newPicture);
    if (onSuccess) {
      // Refresh citizen data
      api.get('/api/citizen/profile.php').then(response => {
        if (response.data.success) {
          onSuccess(response.data.citizen);
        }
      });
    }
  };

  if (!citizen) return null;

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Edit Profile</h2>
        <p className="card-subtitle">Update your citizen information</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="edit-profile-content">
        <div className="profile-picture-section">
          <h3>Profile Picture</h3>
          <ProfilePictureUpload
            currentPicture={profilePicture}
            onUploadSuccess={handlePictureUpload}
          />
        </div>

        <Formik
          initialValues={{
            full_name: citizen.full_name || '',
            sex: citizen.sex || '',
            date_of_birth: citizen.date_of_birth || '',
            marital_status: citizen.marital_status || 'single',
            phone_number: citizen.phone_number || '',
            address: citizen.address || '',
            mother_name: citizen.mother_name || ''
          }}
          validationSchema={EditProfileSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="edit-profile-form">
              <div className="form-group">
                <label className="form-label" htmlFor="full_name">
                  Full Name *
                </label>
                <Field
                  type="text"
                  name="full_name"
                  id="full_name"
                  className="form-input"
                />
                <ErrorMessage name="full_name" component="div" className="form-error" />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="sex">
                    Sex *
                  </label>
                  <Field as="select" name="sex" id="sex" className="form-select">
                    <option value="">Select sex</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </Field>
                  <ErrorMessage name="sex" component="div" className="form-error" />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="marital_status">
                    Marital Status *
                  </label>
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
                <label className="form-label" htmlFor="date_of_birth">
                  Date of Birth *
                </label>
                <Field
                  type="date"
                  name="date_of_birth"
                  id="date_of_birth"
                  className="form-input"
                />
                <ErrorMessage name="date_of_birth" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phone_number">
                  Phone Number
                </label>
                <Field
                  type="tel"
                  name="phone_number"
                  id="phone_number"
                  className="form-input"
                />
                <ErrorMessage name="phone_number" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="address">
                  Address
                </label>
                <Field
                  as="textarea"
                  name="address"
                  id="address"
                  className="form-input"
                  rows="3"
                />
                <ErrorMessage name="address" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="mother_name">
                  Mother's Name
                </label>
                <Field
                  type="text"
                  name="mother_name"
                  id="mother_name"
                  className="form-input"
                />
                <ErrorMessage name="mother_name" component="div" className="form-error" />
              </div>

              <div className="form-actions">
                {onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="btn btn-secondary"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Updating...' : 'Update Profile'}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default EditProfileForm;

