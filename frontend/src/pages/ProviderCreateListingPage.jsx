import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function ProviderCreateListingPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', price: '', campus: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.createListing({ ...form, price: parseFloat(form.price) });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to create listing');
    }
    setLoading(false);
  };

  return (
    <div className="form-container" style={{ maxWidth: '540px' }}>
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Create Listing</h1>
        <p className="form-subtitle">Offer a new service to students</p>

        <div className="form-group">
          <label htmlFor="cl-title">Service Title</label>
          <input id="cl-title" value={form.title} onChange={set('title')} placeholder="e.g. Python Tutoring" required />
        </div>

        <div className="form-group">
          <label htmlFor="cl-desc">Description</label>
          <textarea id="cl-desc" value={form.description} onChange={set('description')} placeholder="Describe what you offer, your experience, availability..." required />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label htmlFor="cl-category">Category</label>
            <select id="cl-category" value={form.category} onChange={set('category')} required>
              <option value="">Select...</option>
              <option value="Tutoring">Tutoring</option>
              <option value="Design">Design</option>
              <option value="Delivery">Delivery</option>
              <option value="Writing">Writing</option>
              <option value="Coding">Coding</option>
              <option value="Cleaning">Cleaning</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cl-campus">Campus</label>
            <select id="cl-campus" value={form.campus} onChange={set('campus')} required>
              <option value="">Select...</option>
              <option value="MAIN_CAMPUS">Main Campus</option>
              <option value="TECHNOLOGY_CAMPUS">Technology Campus</option>
              <option value="SCIENCE_CAMPUS">Science Campus</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="cl-price">Price (ETB)</label>
          <input id="cl-price" type="number" min="1" step="0.01" value={form.price} onChange={set('price')} placeholder="100.00" required />
        </div>

        {error && <div className="form-error">{error}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Publishing...' : 'Publish Listing'}
        </button>
      </form>
    </div>
  );
}
