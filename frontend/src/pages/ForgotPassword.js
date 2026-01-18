import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../utils/api';
import './Auth.css';

const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email or username is required'),
});

const ForgotPassword = () => {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (values) => {
    setError('');
    setSuccess(false);
    setIsSubmitting(true);

    try {
      const response = await api.post('/api/forgot-password.php', {
        email: values.email,
        username: values.email, // Accept both email and username
      });

      if (response.data.success) {
        setSuccess(true);
      } else {
        setError(response.data.error || 'An error occurred. Please try again.');
      }
    } catch (err) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('An error occurred. Please try again later.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Forgot Password?</h1>
            <p>Enter your email or username to reset your password</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {success ? (
            <div className="alert alert-success">
              <p>
                If an account with that email exists, a password reset link has been sent to your email.
                Please check your inbox and follow the instructions to reset your password.
              </p>
              <p style={{ marginTop: '15px' }}>
                <Link to="/login">Back to Login</Link>
              </p>
            </div>
          ) : (
            <Formik
              initialValues={{ email: '' }}
              validationSchema={ForgotPasswordSchema}
              onSubmit={handleSubmit}
            >
              {() => (
                <Form>
                  <div className="form-group">
                    <label className="form-label" htmlFor="email">
                      Email or Username
                    </label>
                    <Field
                      type="text"
                      name="email"
                      id="email"
                      className="form-input"
                      placeholder="Enter your email or username"
                    />
                    <ErrorMessage name="email" component="div" className="form-error" />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </Form>
              )}
            </Formik>
          )}

          <div className="auth-footer">
            <p>
              Remember your password? <Link to="/login">Login here</Link>
            </p>
            <p>
              <Link to="/">Back to Home</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
