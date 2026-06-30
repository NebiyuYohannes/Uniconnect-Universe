import { useState, useEffect } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';

export default function ManageListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  
  const [editModal, setEditModal] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [campus, setCampus] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalMsg, setModalMsg] = useState('');

  const fetchListings = async () => {
    try {
      const res = await api.getProviderListings();
      setListings(res || []);
    } catch (err) {
      setError(err.message || 'Failed to load your listings.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const openEditModal = (listing) => {
    setModalMsg('');
    setTitle(listing.title);
    setDescription(listing.description);
    setCategory(listing.category);
    setPrice(listing.price);
    setCampus(listing.campus);
    setStatus(listing.status || 'ACTIVE');
    setEditModal(listing);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setModalMsg('');
    try {
      await api.updateListing(editModal.id, {
        title,
        description,
        category,
        price: parseFloat(price),
        campus,
        status
      });
      setModalMsg('Listing updated successfully!');
      fetchListings();
      setTimeout(() => setEditModal(null), 1200);
    } catch (err) {
      setModalMsg(err.message || 'Failed to update listing.');
    }
    setModalLoading(false);
  };

  const handleToggleStatus = async (listing) => {
    const nextStatus = listing.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      await api.updateListing(listing.id, {
        title: listing.title,
        description: listing.description,
        category: listing.category,
        price: listing.price,
        campus: listing.campus,
        status: nextStatus
      });
      fetchListings();
    } catch (err) {
      alert(err.message || 'Failed to update status.');
    }
  };

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>Manage My Listings</h1>
          <p>Pause, resume, or edit your service listings here</p>
        </div>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : error ? (
        <div className="form-error">{error}</div>
      ) : listings.length === 0 ? (
        <div className="empty-state">
          <h3>No listings created yet</h3>
          <p>Create a service listing to start earning on campus</p>
        </div>
      ) : (
        <div className="card-grid">
          {listings.map((l) => (
            <div key={l.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '220px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.25rem' }}>{l.title}</h3>
                  <span className={`badge ${l.status === 'ACTIVE' ? 'badge-status-completed' : 'badge-status-pending'}`}>
                    {l.status}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {l.description}
                </p>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '1.35rem', fontWeight: 'bold', color: 'var(--accent-indigo)' }}>
                    ${l.price}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    📍 {l.campus}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => handleToggleStatus(l)}>
                    {l.status === 'ACTIVE' ? 'Pause' : 'Activate'}
                  </button>
                  <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => openEditModal(l)}>
                    Edit Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {}
      <Modal isOpen={!!editModal} onClose={() => setEditModal(null)}>
        <h2>Edit Service Details</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Update information for your published service</p>

        <form onSubmit={handleUpdate}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="form-group">
            <label htmlFor="desc">Description</label>
            <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} required style={{ minHeight: '100px' }} />
          </div>

          <div className="form-group">
            <label htmlFor="cat">Category</label>
            <input type="text" id="cat" value={category} onChange={(e) => setCategory(e.target.value)} required />
          </div>

          <div className="form-group">
            <label htmlFor="price">Price ($)</label>
            <input type="number" id="price" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>

          <div className="form-group">
            <label htmlFor="campus">Campus</label>
            <input type="text" id="campus" value={campus} onChange={(e) => setCampus(e.target.value)} required />
          </div>

          <div className="form-group">
            <label htmlFor="status">Listing Status</label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: '#1e293b', border: '1px solid var(--border-glass)', color: 'var(--text-primary)' }}>
              <option value="ACTIVE">Active (Visible to everyone)</option>
              <option value="PAUSED">Paused (Hidden from searches)</option>
            </select>
          </div>

          {modalMsg && (
            <div className={modalMsg.includes('successfully') ? 'form-success' : 'form-error'} style={{ marginBottom: '1rem' }}>
              {modalMsg}
            </div>
          )}

          <div className="modal-actions" style={{ marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setEditModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={modalLoading}>
              {modalLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
