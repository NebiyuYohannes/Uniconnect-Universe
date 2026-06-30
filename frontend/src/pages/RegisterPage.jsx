import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const lowerEmail = email.toLowerCase();
    if (!lowerEmail.endsWith('.edu') && !lowerEmail.endsWith('.edu.et')) {
      setError('Only university emails (.edu or .edu.et) are allowed.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register({ fullName, email, password });
      const payload = JSON.parse(atob(res.token.split('.')[1]));
      login(res.token, {
        email: payload.sub,
        role: payload.role || 'CUSTOMER',
      });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Join UniConnect</h1>
        <p className="form-subtitle">Create your campus marketplace account</p>

        <div className="form-group">
          <label htmlFor="reg-name">Full Name</label>
          <input id="reg-name" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" required />
        </div>

        <div className="form-group">
          <label htmlFor="reg-email">Email</label>
          <input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@student.aau.edu.et" required />
        </div>

        <div className="form-group">
          <label htmlFor="reg-password">Password</label>
          <input id="reg-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" required minLength={6} />
        </div>

        {error && <div className="form-error">{error}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <div className="form-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </form>
    </div>
  );
}
