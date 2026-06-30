import { useState, useEffect } from 'react';
import { api } from '../api/client';

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchApps = async () => {
    try {
      const res = await api.getApplications();
      setApps(res || []);
    } catch { setApps([]); }
    setLoading(false);
  };

  useEffect(() => { fetchApps(); }, []);

  const handleAction = async (id, action) => {
    setActionLoading(id);
    try {
      if (action === 'approve') await api.approveApplication(id);
      else await api.rejectApplication(id);
      await fetchApps();
    } catch {}
    setActionLoading(null);
  };

  const statusBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === 'pending') return 'badge badge-status-pending';
    if (s === 'approved') return 'badge badge-status-approved';
    if (s === 'rejected') return 'badge badge-status-rejected';
    return 'badge';
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Provider Applications</h1>
        <p>Review and manage student provider applications</p>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : apps.length === 0 ? (
        <div className="empty-state">
          <h3>No applications to review</h3>
          <p>When students apply to become providers, their applications will appear here</p>
        </div>
      ) : (
        <div className="card-grid">
          {apps.map((a) => (
            <div key={a.id} className="card">
              <div className="card-title">{a.userName || 'Applicant'}</div>
              <div className="card-meta">
                <span className={statusBadge(a.status)}>{a.status}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                <strong>Skills:</strong> {a.skills}
              </p>
              {a.portfolioLinks && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                  Portfolio: <a href={a.portfolioLinks} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cyan)' }}>{a.portfolioLinks}</a>
                </p>
              )}
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', marginBottom: '1rem' }}>
                {a.idCardBase64 && (
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>ID Card</div>
                    <img src={a.idCardBase64} alt="ID Card" style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-glass)' }} />
                  </div>
                )}
                {a.photoBase64 && (
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Photo</div>
                    <img src={a.photoBase64} alt="Applicant Photo" style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-glass)' }} />
                  </div>
                )}
              </div>
              <div className="card-footer">
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString() : ''}
                </span>
                {a.status === 'PENDING' && (
                  <div className="btn-group">
                    <button className="btn btn-success btn-sm" onClick={() => handleAction(a.id, 'approve')} disabled={actionLoading === a.id}>
                      Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleAction(a.id, 'reject')} disabled={actionLoading === a.id}>
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
