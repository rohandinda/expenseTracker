import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

const Login = ({ switchToRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // PREVENT PAGE RELOAD
    setError('');
    setLoading(true);

    console.log('Logging in user:', formData);

    const result = await login(formData.email, formData.password);
    
    console.log('Login result:', result);
    
    if (!result.success) {
      setError(result.error);
    }
    // If successful, the AuthContext will automatically update the user state
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <h2>Login to Your Account</h2>
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>
        
        <div className="form-group">
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading} 
          className="auth-button"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="auth-switch">
        Don't have an account?{' '}
        <button 
          type="button" 
          onClick={switchToRegister} 
          className="link-button"
          disabled={loading}
        >
          Sign up
        </button>
      </p>
    </div>
  );
};

export default Login;