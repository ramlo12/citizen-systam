import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import './Auth.css';

const LoginSchema = Yup.object().shape({
  username: Yup.string().required('Username is required'),
  password: Yup.string().required('Password is required'),
  rememberMe: Yup.boolean()
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleSubmit = async (values, { setSubmitting }) => {
    setError('');
    // You can extend the login API later to send values.rememberMe if needed
    const result = await login(values.username, values.password);
    
    if (result.success) {
      // Redirect admins to admin dashboard, regular users to user dashboard
      if (result.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(result.error || 'Login failed');
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Login</h1>
            <p>Welcome back to Citizen System</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <Formik
            initialValues={{ username: '', password: '', rememberMe: false }}
            validationSchema={LoginSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form>
                <div className="form-group">
                  <label className="form-label" htmlFor="username">
                    Username or Email
                  </label>
                  <Field
                    type="text"
                    name="username"
                    id="username"
                    className="form-input"
                    placeholder="Enter your username or email"
                  />
                  <ErrorMessage name="username" component="div" className="form-error" />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="password">
                    Password
                  </label>
                  <Field
                    type="password"
                    name="password"
                    id="password"
                    className="form-input"
                    placeholder="Enter your password"
                  />
                  <ErrorMessage name="password" component="div" className="form-error" />
                </div>

                <div className="auth-row-between">
                  <label className="auth-remember-me">
                    <Field type="checkbox" name="rememberMe" />
                    <span>Remember Me</span>
                  </label>
                  <Link to="/forgot-password" style={{ fontSize: '14px', color: '#2563eb', textDecoration: 'none' }}>
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Logging in...' : 'Login'}
                </button>
              </Form>
            )}
          </Formik>

          <div className="auth-footer">
            <p>
              Don't have an account? <Link to="/register">Register here</Link>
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

export default Login;

