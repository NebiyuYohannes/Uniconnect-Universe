import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function ProviderBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchBookings = async () => {
    try {
      const res = await api.getProviderBookings();
      setBookings(res || []);
    } catch { setBookings([]); }
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleAction = async (id, action) => {
    setActionLoading(id);
    try {
      if (action === 'accept') await api.acceptBooking(id);
      else if (action === 'reject') await api.rejectBooking(id);
      else if (action === 'cancel') {
        if (!window.confirm("Are you sure you want to cancel this booking?")) return;
        await api.cancelBooking(id);
      } else if (action === 'dispute') {
        if (!window.confirm("Are you sure you want to raise a dispute for this booking?")) return;
        await api.disputeBooking(id);
      }
      await fetchBookings();
    } catch {}
    setActionLoading(null);
  };

  const statusBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === 'pending' || s === 'awaiting_verification') return 'badge badge-status-pending';
    if (s === 'accepted') return 'badge badge-status-accepted';
    if (s === 'rejected' || s === 'cancelled') return 'badge badge-status-rejected';
    if (s === 'completed') return 'badge badge-status-completed';
    if (s === 'disputed') return 'bg-orange-500 text-white rounded-full px-2 py-1 text-xs font-bold';
    return 'badge';
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Booking Requests</h1>
        <p>Manage incoming bookings for your services</p>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No booking requests yet</h3>
          <p>When customers book your services, they will appear here</p>
        </div>
      ) : (
        <div className="card-grid">
          {bookings.map((b) => (
            <div key={b.id} className="card">
              <div className="card-title">{b.listingTitle}</div>
              <div className="card-meta">
                <span className={statusBadge(b.status)}>{b.status === 'AWAITING_VERIFICATION' ? 'VERIFYING PAYMENT' : b.status.replace('_', ' ')}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                Customer: {b.buyerName}
              </p>

              {b.paymentReceiptBase64 && (
                <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Payment Receipt</div>
                  {b.paymentReceiptBase64.includes('mocked_card') ? (
                    <div className="p-3 bg-gray-800 rounded text-green-400 text-sm border border-gray-700 text-center font-mono">✅ Card Payment Verified via Mock Checkout</div>
                  ) : (
                    <img src={b.paymentReceiptBase64} alt="Payment Receipt" style={{ width: '100%', height: '160px', objectFit: 'contain', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px', border: '1px solid var(--border-glass)' }} />
                  )}
                </div>
              )}

              <div className="card-footer mt-4 flex flex-col gap-2 border-t border-gray-800 pt-3">
                <div className="flex justify-between w-full items-center">
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ''}
                  </span>
                  {(b.status === 'PENDING' || b.status === 'AWAITING_VERIFICATION') && (
                    <div className="btn-group">
                      <button className="btn btn-success btn-sm" onClick={() => handleAction(b.id, 'accept')} disabled={actionLoading === b.id}>
                        Accept
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleAction(b.id, 'reject')} disabled={actionLoading === b.id}>
                        Reject
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 w-full mt-2">
                  <button className="bg-indigo-900/40 text-indigo-400 hover:bg-indigo-900 hover:text-white px-3 py-1 rounded text-sm transition-colors border border-indigo-900/50" onClick={() => navigate(`/chat/${b.buyerId}`)}>
                    Chat
                  </button>
                  {(b.status === 'PENDING' || b.status === 'AWAITING_VERIFICATION' || b.status === 'ACCEPTED') && (
                    <button className="bg-red-900/40 text-red-400 hover:bg-red-900 hover:text-white px-3 py-1 rounded text-sm transition-colors border border-red-900/50" onClick={() => handleAction(b.id, 'cancel')}>
                      Cancel
                    </button>
                  )}
                  {(b.status === 'ACCEPTED' || b.status === 'COMPLETED') && (
                    <button className="bg-orange-900/40 text-orange-400 hover:bg-orange-900 hover:text-white px-3 py-1 rounded text-sm transition-colors border border-orange-900/50" onClick={() => handleAction(b.id, 'dispute')}>
                      Dispute
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
