import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';

export default function ProviderProfilePage() {
  const { id } = useParams();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.getProviderProfile(id);
        setProvider(res);
      } catch (err) {
        setError(err.message || 'Failed to load provider profile.');
      }
      setLoading(false);
    };
    fetchProfile();
  }, [id]);

  const renderStars = (rating) => {
    const fullStars = Math.round(rating || 0);
    return (
      <div style={{ display: 'inline-flex', color: '#f59e0b', fontSize: '1.1rem' }}>
        {[...Array(5)].map((_, i) => (
          <span key={i}>{i < fullStars ? '★' : '☆'}</span>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="loading"><div className="spinner" /></div>;
  }

  if (error || !provider) {
    return (
      <div className="page" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <h2 style={{ color: 'var(--accent-rose)', marginBottom: '1rem' }}>Oops! Profile Error</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{error || 'Provider profile not found.'}</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-block' }}>Go Back Home</Link>
      </div>
    );
  }

  return (
    <div className="page" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      {}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', padding: '2.5rem', marginBottom: '2.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', zIndex: 0 }} />
        
        <div style={{ position: 'relative', width: '130px', height: '130px', borderRadius: '50%', overflow: 'hidden', background: '#1e293b', border: '3px solid var(--accent-indigo)', flexShrink: 0, zIndex: 1 }}>
          {provider.profileImageBase64 ? (
            <img src={provider.profileImageBase64} alt={provider.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '3rem', fontWeight: 'bold' }}>
              {provider.fullName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', zIndex: 1 }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {provider.fullName}
            <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-emerald)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              Verified Provider
            </span>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            {renderStars(provider.averageRating)}
            <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
              {provider.averageRating > 0 ? provider.averageRating.toFixed(1) : 'No reviews'}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>|</span>
            <span style={{ color: 'var(--text-secondary)' }}>{provider.reviews.length} reviews received</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
            {provider.bio || "This provider hasn't set up a bio yet."}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        
        {}
        <div style={{ flex: '1 1 550px' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.6rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
            Active Services ({provider.listings.filter(l => l.status === 'ACTIVE').length})
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {provider.listings.filter(l => l.status === 'ACTIVE').length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No active listings published.
              </div>
            ) : (
              provider.listings.filter(l => l.status === 'ACTIVE').map((listing) => (
                <div key={listing.id} className="card hover-glow" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{listing.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {listing.description}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span>📍 {listing.campus}</span>
                      <span>🏷️ {listing.category}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '1.5rem' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--accent-indigo)', marginBottom: '0.75rem' }}>
                      ${listing.price}
                    </div>
                    {}
                    <Link to="/" className="btn btn-ghost btn-sm">View in Market</Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {}
        <div style={{ flex: '1 1 350px' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.6rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
            Reviews & Feedback
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {provider.reviews.length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No reviews yet. Be the first to order and leave a review!
              </div>
            ) : (
              provider.reviews.map((rev) => (
                <div key={rev.id} className="card" style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.015)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <strong style={{ fontSize: '0.95rem' }}>{rev.reviewerName}</strong>
                    {renderStars(rev.rating)}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic', marginBottom: '0.5rem' }}>
                    "{rev.comment || 'No comment provided'}"
                  </p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
