import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import api from '../utils/api';
import './Auth.css';

const ResetPasswordSchema = Yup.object().shape({
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Password confirmation is required'),
});

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Verify token on component mount
    if (!token) {
      setError('Invalid reset link. Token is missing.');
      setIsValidating(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const response = await api.get(`/api/verify-reset-token.php?token=${encodeURIComponent(token)}`);
        
        if (response.data.valid) {
          setTokenValid(true);
        } else {
          setError(response.data.error || 'Invalid or expired token. Please request a new password reset link.');
        }
      } catch (err) {
        if (err.response?.data?.error) {
          setError(err.response.data.error);
        } else {
          setError('Invalid or expired token. Please request a new password reset link.');
        }
      } finally {
        setIsValidating(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (values) => {
    setError('');
    setSuccess(false);
    setIsSubmitting(true);

    try {
      const response = await api.post('/api/reset-password.php', {
        token: token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      if (response.data.success) {
        setSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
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

  if (isValidating) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h1>Verifying Reset Link...</h1>
              <p>Please wait while we verify your reset link.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h1>Invalid Reset Link</h1>
              <p>The password reset link is invalid or has expired.</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="auth-footer">
              <p>
                <Link to="/forgot-password">Request a new reset link</Link>
              </p>
              <p>
                <Link to="/login">Back to Login</Link>
              </p>
              <p>
                <Link to="/">Back to Home</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Reset Password</h1>
            <p>Enter your new password below</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {success ? (
            <div className="alert alert-success">
              <p>
                Your password has been reset successfully! You will be redirected to the login page shortly.
              </p>
              <p style={{ marginTop: '15px' }}>
                <Link to="/login">Go to Login Now</Link>
              </p>
            </div>
          ) : (
            <Formik
              initialValues={{ password: '', confirmPassword: '' }}
              validationSchema={ResetPasswordSchema}
              onSubmit={handleSubmit}
            >
              {() => (
                <Form>
                  <div className="form-group">
                    <label className="form-label" htmlFor="password">
                      New Password
                    </label>
                    <Field
                      type="password"
                      name="password"
                      id="password"
                      className="form-input"
                      placeholder="Enter your new password"
                    />
                    <ErrorMessage name="password" component="div" className="form-error" />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="confirmPassword">
                      Confirm Password
                    </label>
                    <Field
                      type="password"
                      name="confirmPassword"
                      id="confirmPassword"
                      className="form-input"
                      placeholder="Confirm your new password"
                    />
                    <ErrorMessage name="confirmPassword" component="div" className="form-error" />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Resetting...' : 'Reset Password'}
                  </button>
                </Form>
              )}
            </Formik>
          )}

          <div className="auth-footer">
            <p>
              <Link to="/login">Back to Login</Link>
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

export default ResetPassword;
