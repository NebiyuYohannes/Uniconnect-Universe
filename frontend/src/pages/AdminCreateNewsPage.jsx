import { useState } from 'react';
import { api } from '../api/client';

export default function AdminCreateNewsPage() {
  const [form, setForm] = useState({ title: '', content: '', category: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.createNews(form);
      setSuccess('News article published!');
      setForm({ title: '', content: '', category: '' });
    } catch (err) {
      setError(err.message || 'Failed to publish');
    }
    setLoading(false);
  };

  return (
    <div className="form-container" style={{ maxWidth: '540px' }}>
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Post News</h1>
        <p className="form-subtitle">Publish a campus announcement</p>

        <div className="form-group">
          <label htmlFor="cn-title">Title</label>
          <input id="cn-title" value={form.title} onChange={set('title')} placeholder="Article headline" required />
        </div>

        <div className="form-group">
          <label htmlFor="cn-category">Category</label>
          <select id="cn-category" value={form.category} onChange={set('category')} required>
            <option value="">Select...</option>
            <option value="General">General</option>
            <option value="Academic">Academic</option>
            <option value="Events">Events</option>
            <option value="Sports">Sports</option>
            <option value="Announcements">Announcements</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="cn-content">Content</label>
          <textarea id="cn-content" value={form.content} onChange={set('content')} placeholder="Write your article..." style={{ minHeight: '160px' }} required />
        </div>

        {error && <div className="form-error">{error}</div>}
        {success && <div className="form-success">{success}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Publishing...' : 'Publish Article'}
        </button>
      </form>
    </div>
  );
}
