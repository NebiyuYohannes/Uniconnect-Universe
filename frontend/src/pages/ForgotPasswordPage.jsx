import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await api.forgotPassword(email);
      setMessage(res.message);
    } catch (err) {
      setError(err.message || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Reset Password</h1>
        <p className="form-subtitle">Enter your university email to receive a reset link</p>

        <div className="form-group">
          <label htmlFor="reset-email">Email</label>
          <input id="reset-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@student.aau.edu.et" required />
        </div>

        {error && <div className="form-error">{error}</div>}
        {message && <div className="form-success" style={{ wordBreak: 'break-all' }}>{message}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>

        <div className="form-footer">
          Remembered your password? <Link to="/login">Sign in</Link>
        </div>
      </form>
    </div>
  );
}
