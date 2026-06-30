import { useState, useEffect } from 'react';
import { api } from '../api/client';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminDashboard();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleDemote = async (userId) => {
    if (!window.confirm("Are you sure you want to revoke this user's provider status?")) return;
    try {
      await api.demoteProvider(userId);
      await fetchDashboard();
    } catch (err) {
      alert(err.message || 'Failed to demote user');
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    try {
      await api.deleteListingAdmin(listingId);
      await fetchDashboard();
    } catch (err) {
      alert(err.message || 'Failed to delete listing');
    }
  };

  if (loading) return <div className="page"><div className="loading"><div className="spinner" /></div></div>;
  if (error) return <div className="page"><div className="form-error">{error}</div></div>;
  if (!data) return null;

  return (
    <div className="page" style={{ padding: '2rem 5%' }}>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Platform Overview & Management</p>
      </div>

      <div className="stats-section" style={{ marginTop: '2rem', marginBottom: '3rem' }}>
        <div className="stat-item">
          <div className="stat-number">{data.totalUsers}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">{data.totalListings}</div>
          <div className="stat-label">Total Listings</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">{data.totalBookings}</div>
          <div className="stat-label">Total Bookings</div>
        </div>
      </div>

      <h2 style={{ marginBottom: '1rem' }}>User Management</h2>
      <div style={{ overflowX: 'auto', marginBottom: '3rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)', border: '1px solid var(--border-glass)', borderRadius: '8px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Name</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Email</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Role</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <td style={{ padding: '1rem' }}>{u.fullName}</td>
                <td style={{ padding: '1rem' }}>{u.email}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={`badge ${u.role === 'ADMIN' ? 'badge-category' : u.role === 'SERVICE_PROVIDER' ? 'badge-status-approved' : ''}`}>{u.role}</span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {u.role === 'SERVICE_PROVIDER' && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleDemote(u.id)}>Revoke Provider</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ marginBottom: '1rem' }}>Active Listings</h2>
      <div style={{ overflowX: 'auto', marginBottom: '3rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)', border: '1px solid var(--border-glass)', borderRadius: '8px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Title</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Provider</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Category</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.listings.map(l => (
              <tr key={l.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <td style={{ padding: '1rem' }}>{l.title}</td>
                <td style={{ padding: '1rem' }}>{l.providerName}</td>
                <td style={{ padding: '1rem' }}>{l.category}</td>
                <td style={{ padding: '1rem' }}>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteListing(l.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <h2 style={{ marginBottom: '1rem' }}>Recent Bookings</h2>
      <div style={{ overflowX: 'auto', marginBottom: '3rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--bg-glass)', backdropFilter: 'blur(10px)', border: '1px solid var(--border-glass)', borderRadius: '8px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Service</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Buyer</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Provider</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-secondary)' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.bookings.map(b => (
              <tr key={b.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <td style={{ padding: '1rem' }}>{b.listingTitle}</td>
                <td style={{ padding: '1rem' }}>{b.buyerName}</td>
                <td style={{ padding: '1rem' }}>{b.providerName}</td>
                <td style={{ padding: '1rem' }}>
                  <span className={b.status === 'PENDING' || b.status === 'AWAITING_VERIFICATION' ? 'badge badge-status-pending' : b.status === 'ACCEPTED' || b.status === 'COMPLETED' ? 'badge badge-status-approved' : b.status === 'DISPUTED' ? 'bg-orange-500 text-white rounded-full px-2 py-1 text-xs font-bold' : 'badge badge-status-rejected'}>{b.status.replace('_', ' ')}</span>
                </td>
                <td style={{ padding: '1rem' }}>
                  {b.status === 'DISPUTED' && (
                    <div className="flex gap-2">
                      <button className="bg-red-900/40 text-red-400 hover:bg-red-900 hover:text-white px-2 py-1 rounded text-xs transition-colors border border-red-900/50" onClick={async () => {
                        if (!window.confirm("Resolve dispute by CANCELLING the booking (refunds buyer)?")) return;
                        try {
                          await api.resolveDispute(b.id, 'CANCELLED');
                          await fetchDashboard();
                        } catch (err) { alert(err.message); }
                      }}>Refund Buyer</button>
                      <button className="bg-green-900/40 text-green-400 hover:bg-green-900 hover:text-white px-2 py-1 rounded text-xs transition-colors border border-green-900/50" onClick={async () => {
                        if (!window.confirm("Resolve dispute by COMPLETING the booking (pays provider)?")) return;
                        try {
                          await api.resolveDispute(b.id, 'COMPLETED');
                          await fetchDashboard();
                        } catch (err) { alert(err.message); }
                      }}>Pay Provider</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
