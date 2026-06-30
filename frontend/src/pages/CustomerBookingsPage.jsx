import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import Modal from '../components/Modal';

export default function CustomerBookingsPage() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewModal, setReviewModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.getCustomerBookings();
        setBookings(res || []);
      } catch { setBookings([]); }
      setLoading(false);
    };
    fetch();
  }, []);

  const handleReview = async () => {
    setReviewLoading(true);
    setReviewMsg('');
    try {
      await api.createReview({ bookingId: reviewModal.id, rating, comment });
      setReviewMsg('Review submitted!');
      setTimeout(() => setReviewModal(null), 1200);
    } catch (err) {
      setReviewMsg(err.message || 'Failed to submit review');
    }
    setReviewLoading(false);
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await api.cancelBooking(bookingId);
      const res = await api.getCustomerBookings();
      setBookings(res || []);
    } catch (err) { alert(err.message); }
  };

  const handleDispute = async (bookingId) => {
    if (!window.confirm("Are you sure you want to raise a dispute for this booking?")) return;
    try {
      await api.disputeBooking(bookingId);
      const res = await api.getCustomerBookings();
      setBookings(res || []);
    } catch (err) { alert(err.message); }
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
        <h1>My Bookings</h1>
        <p>Track all your service bookings</p>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No bookings yet</h3>
          <p>Browse listings and book a service to get started</p>
        </div>
      ) : (
        <div className="card-grid">
          {bookings.map((b) => (
            <div key={b.id} className="card">
              <div className="card-title">{b.listingTitle}</div>
              <div className="card-meta">
                <span className={statusBadge(b.status)}>{b.status.replace('_', ' ')}</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Provider: {b.providerName}
              </p>
              <div className="card-footer mt-4 flex flex-col gap-2 border-t border-gray-800 pt-3">
                <div className="flex justify-between w-full items-center">
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ''}
                  </span>
                  {(b.status === 'ACCEPTED' || b.status === 'COMPLETED') && (
                    <button className="btn btn-ghost btn-sm" onClick={() => { setReviewMsg(''); setRating(5); setComment(''); setReviewModal(b); }}>
                      Leave Review
                    </button>
                  )}
                </div>
                <div className="flex justify-end gap-2 w-full mt-2">
                  <button className="bg-indigo-900/40 text-indigo-400 hover:bg-indigo-900 hover:text-white px-3 py-1 rounded text-sm transition-colors border border-indigo-900/50" onClick={() => navigate(`/chat/${b.providerId}`)}>
                    Chat
                  </button>
                  {(b.status === 'PENDING' || b.status === 'AWAITING_VERIFICATION' || b.status === 'ACCEPTED') && (
                    <button className="bg-red-900/40 text-red-400 hover:bg-red-900 hover:text-white px-3 py-1 rounded text-sm transition-colors border border-red-900/50" onClick={() => handleCancel(b.id)}>
                      Cancel
                    </button>
                  )}
                  {(b.status === 'ACCEPTED' || b.status === 'COMPLETED') && (
                    <button className="bg-orange-900/40 text-orange-400 hover:bg-orange-900 hover:text-white px-3 py-1 rounded text-sm transition-colors border border-orange-900/50" onClick={() => handleDispute(b.id)}>
                      Dispute
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!reviewModal} onClose={() => setReviewModal(null)}>
        <h2>Leave a Review</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          For: <strong style={{ color: 'var(--text-primary)' }}>{reviewModal?.listingTitle}</strong>
        </p>

        <div className="form-group">
          <label>Rating</label>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className="star" onClick={() => setRating(n)} style={{ color: n <= rating ? '#f59e0b' : 'var(--text-muted)' }}>
                ★
              </span>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="review-comment">Comment (optional)</label>
          <textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience..." />
        </div>

        {reviewMsg && (
          <div className={reviewMsg.includes('submitted') ? 'form-success' : 'form-error'}>{reviewMsg}</div>
        )}

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setReviewModal(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleReview} disabled={reviewLoading}>
            {reviewLoading ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
