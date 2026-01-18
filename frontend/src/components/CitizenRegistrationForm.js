import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../utils/api';

const CitizenRegistrationSchema = Yup.object().shape({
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

const CitizenRegistrationForm = ({ onSuccess, onCancel }) => {
  const [error, setError] = useState('');

  const handleSubmit = async (values, { setSubmitting }) => {
    setError('');
    try {
      const response = await api.post('/api/citizen/register.php', values);
      
      if (response.data.success) {
        onSuccess(response.data.citizen);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Registration failed');
      setSubmitting(false);
    }
  };

  // Set default dates
  const today = new Date().toISOString().split('T')[0];
  const expirationDate = new Date();
  expirationDate.setFullYear(expirationDate.getFullYear() + 10);
  const expirationDateStr = expirationDate.toISOString().split('T')[0];

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Citizen Registration</h2>
        <p className="card-subtitle">Please fill in your citizen information</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <Formik
        initialValues={{
          full_name: '',
          sex: '',
          date_of_birth: '',
          marital_status: 'single',
          phone_number: '',
          address: '',
          mother_name: '',
          registration_date: today,
          expiration_date: expirationDateStr
        }}
        validationSchema={CitizenRegistrationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form>
            <div className="form-group">
              <label className="form-label" htmlFor="full_name">
                Full Name *
              </label>
              <Field
                type="text"
                name="full_name"
                id="full_name"
                className="form-input"
                placeholder="Enter your full name"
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
                placeholder="Enter your phone number"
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
                placeholder="Enter your address"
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
                placeholder="Enter your mother's name"
              />
              <ErrorMessage name="mother_name" component="div" className="form-error" />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="registration_date">
                  Registration Date *
                </label>
                <Field
                  type="date"
                  name="registration_date"
                  id="registration_date"
                  className="form-input"
                />
                <ErrorMessage name="registration_date" component="div" className="form-error" />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="expiration_date">
                  Expiration Date *
                </label>
                <Field
                  type="date"
                  name="expiration_date"
                  id="expiration_date"
                  className="form-input"
                />
                <ErrorMessage name="expiration_date" component="div" className="form-error" />
              </div>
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
                {isSubmitting ? 'Registering...' : 'Register Citizen Profile'}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CitizenRegistrationForm;

