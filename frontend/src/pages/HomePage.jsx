import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import TiltCard from '../components/TiltCard';
import MagneticButton from '../components/MagneticButton';
import LiveLogs from '../components/LiveLogs';
import InteractiveDevice from '../components/InteractiveDevice';

function CountUp({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [hasStarted, end, duration]);

  return <span ref={elementRef}>{count}{suffix}</span>;
}

function Typewriter({ words, speed = 100, pause = 2000 }) {
  const [text, setText] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex];
    let timeout;

    if (!isDeleting && text === current) {
      timeout = setTimeout(() => setIsDeleting(true), pause);
    } else if (isDeleting && text === '') {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
    } else {
      timeout = setTimeout(() => {
        setText(current.substring(0, text.length + (isDeleting ? -1 : 1)));
      }, isDeleting ? speed / 2 : speed);
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, wordIndex, words, speed, pause]);

  return (
    <span className="typewriter-text">
      {text}
      <span className="typewriter-cursor">|</span>
    </span>
  );
}

function RevealOnScroll({ children, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal-section ${visible ? 'revealed' : ''} ${className}`}>
      {children}
    </div>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [campus, setCampus] = useState('');
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('createdAt,desc');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [bookModal, setBookModal] = useState(null);
  const [bookMsg, setBookMsg] = useState('');
  const [bookLoading, setBookLoading] = useState(false);
  const [paymentReceiptBase64, setPaymentReceiptBase64] = useState('');
  
  const [mockCard, setMockCard] = useState('');
  const [mockExpiry, setMockExpiry] = useState('');
  const [mockCvv, setMockCvv] = useState('');
  const [checkoutMode, setCheckoutMode] = useState(false); 

  const handleReceiptChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setBookMsg('Receipt image exceeds 2MB limit.');
        e.target.value = null;
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentReceiptBase64(reader.result);
        setBookMsg('');
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (campus) params.set('campus', campus);
      if (search) params.set('search', search);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sortBy) params.set('sort', sortBy);
      params.set('page', page);
      params.set('size', 12);
      const res = await api.getListings(params.toString());
      setListings(res.content || []);
      setTotalPages(res.totalPages || 0);
    } catch { setListings([]); }
    setLoading(false);
  };

  useEffect(() => { fetchListings(); }, [category, campus, search, minPrice, maxPrice, sortBy, page]);

  const handleBook = async (listingId) => {
    setBookLoading(true);
    setBookMsg('');
    
    if (!paymentReceiptBase64) {
      setBookMsg('Please upload a payment receipt.');
      setBookLoading(false);
      return;
    }

    try {
      await api.createBooking({ listingId, paymentReceiptBase64 });
      setBookMsg('Booking submitted successfully!');
      setTimeout(() => {
        setBookModal(null);
        setPaymentReceiptBase64('');
      }, 1500);
    } catch (err) {
      setBookMsg(err.message || 'Booking failed');
    }
    setBookLoading(false);
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    try {
      await api.deleteListingAdmin(listingId);
      await fetchListings();
    } catch (err) {
      alert(err.message || 'Failed to delete listing');
    }
  };

  return (
    <div className="page">
      <div className="hero-container">
        <div className="hero-content-left">
          <h1 className="hero-title">
            Empower Your<br />
            <Typewriter words={['Campus Experience', 'Study Sessions', 'Side Hustle', 'Creative Projects', 'Campus Deliveries']} />
          </h1>
          <p className="hero-subtitle">
            Welcome to UniConnect — the peer-to-peer marketplace built by students, for students. Hire campus experts or offer your own skills and start earning.
          </p>
          <div className="hero-actions">
            <MagneticButton className="btn btn-primary" onClick={() => document.getElementById('listings-start')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore Services
            </MagneticButton>
            {!user && (
              <MagneticButton href="/register" className="btn btn-ghost">
                Create Account
              </MagneticButton>
            )}
          </div>
        </div>
        <div className="hero-graphic-right">
          <div className="hero-illustration-wrapper">
            {}
            <img 
              src="/campus_p2p_hero.png" 
              alt="Campus Connections Network" 
              className="hero-img-underlay"
            />
            {}
            <svg className="hero-svg-overlay" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="200" cy="200" r="150" stroke="url(#gradient-purple)" strokeWidth="1" strokeDasharray="5 5" className="orbit-rotate-slow" />
              <circle cx="200" cy="200" r="100" stroke="url(#gradient-blue)" strokeWidth="1.5" strokeDasharray="10 5" className="orbit-rotate-fast" />
              <circle cx="200" cy="200" r="50" stroke="url(#gradient-indigo)" strokeWidth="2" />
              
              <g>
                <circle cx="200" cy="50" r="8" fill="var(--accent-indigo)" className="node-pulse" />
                <circle cx="90" cy="130" r="6" fill="var(--accent-purple)" />
                <circle cx="310" cy="130" r="6" fill="var(--accent-cyan)" />
                <circle cx="120" cy="280" r="8" fill="var(--accent-emerald)" className="node-pulse" />
                <circle cx="280" cy="280" r="6" fill="var(--accent-amber)" />
                <circle cx="200" cy="200" r="12" fill="url(#gradient-brand-raw)" className="node-pulse" />
              </g>

              <path d="M 200 200 L 200 50 M 200 200 L 90 130 M 200 200 L 310 130 M 200 200 L 120 280 M 200 200 L 280 280" stroke="var(--border-glass)" strokeWidth="1.5" className="connecting-lines" />

              <defs>
                <linearGradient id="gradient-purple" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gradient-blue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gradient-indigo" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--accent-indigo)" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="gradient-brand-raw" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>

      {}
      <RevealOnScroll>
        <InteractiveDevice />
      </RevealOnScroll>

      <div id="listings-start" className="category-pills">
        {['', 'Tutoring', 'Design', 'Delivery', 'Writing', 'Coding', 'Cleaning', 'Other'].map((cat) => (
          <button 
            key={cat}
            className={`category-pill ${category === cat ? 'active' : ''}`}
            onClick={() => { setCategory(cat); setPage(0); }}
          >
            {cat === '' ? 'All Services' : cat}
          </button>
        ))}
      </div>

      <div className="filters-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
        <input 
          type="text" 
          placeholder="Search services..." 
          value={search} 
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          style={{ 
            flex: '1 1 200px', 
            padding: '0.75rem 1rem', 
            borderRadius: 'var(--radius-sm)', 
            background: 'var(--bg-card)', 
            border: '1px solid var(--border-glass)', 
            color: 'var(--text-primary)' 
          }}
        />
        <input 
          type="number" 
          placeholder="Min Price (ETB)" 
          value={minPrice} 
          onChange={(e) => { setMinPrice(e.target.value); setPage(0); }}
          style={{ 
            width: '130px', 
            padding: '0.75rem', 
            borderRadius: 'var(--radius-sm)', 
            background: 'var(--bg-card)', 
            border: '1px solid var(--border-glass)', 
            color: 'var(--text-primary)' 
          }}
        />
        <input 
          type="number" 
          placeholder="Max Price (ETB)" 
          value={maxPrice} 
          onChange={(e) => { setMaxPrice(e.target.value); setPage(0); }}
          style={{ 
            width: '130px', 
            padding: '0.75rem', 
            borderRadius: 'var(--radius-sm)', 
            background: 'var(--bg-card)', 
            border: '1px solid var(--border-glass)', 
            color: 'var(--text-primary)' 
          }}
        />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(0); }}>
          <option value="">All Categories</option>
          <option value="Tutoring">Tutoring</option>
          <option value="Design">Design</option>
          <option value="Delivery">Delivery</option>
          <option value="Writing">Writing</option>
          <option value="Coding">Coding</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Other">Other</option>
        </select>
        <select value={campus} onChange={(e) => { setCampus(e.target.value); setPage(0); }}>
          <option value="">All Campuses</option>
          <option value="MAIN_CAMPUS">Main Campus</option>
          <option value="TECHNOLOGY_CAMPUS">Technology Campus</option>
          <option value="SCIENCE_CAMPUS">Science Campus</option>
        </select>
        <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(0); }}>
          <option value="createdAt,desc">Newest First</option>
          <option value="price,asc">Price: Low to High</option>
          <option value="price,desc">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : listings.length === 0 ? (
        <div className="empty-state">
          <h3>No listings found</h3>
          <p>Try changing the filters or check back later</p>
        </div>
      ) : (
        <>
          <div className="card-grid">
            {listings.map((listing, index) => (
              <TiltCard 
                key={listing.id} 
                className="card card-animate-enter"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="card-title">{listing.title}</div>
                <div className="card-meta">
                  <span className="badge badge-category">{listing.category}</span>
                  <span className="badge badge-campus">{listing.campus?.replace('_', ' ')}</span>
                </div>
                <div className="card-description">{listing.description}</div>
                <div className="card-footer">
                  <span className="badge-price">{listing.price} ETB</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      by <Link to={`/provider/${listing.providerId}`} style={{ color: 'var(--accent-indigo)', fontWeight: '500' }}>{listing.providerName}</Link>
                    </span>
                    {user?.role === 'CUSTOMER' && (
                      <button className="btn btn-primary btn-sm" onClick={() => { setBookMsg(''); setBookModal(listing); }}>
                        Book
                      </button>
                    )}
                    {user?.role === 'ADMIN' && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteListing(listing.id)}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>Previous</button>
              <span style={{ padding: '0.5rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Page {page + 1} of {totalPages}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>Next</button>
            </div>
          )}
        </>
      )}

      {}
      <RevealOnScroll>
        <LiveLogs />
      </RevealOnScroll>

      {}
      <RevealOnScroll>
        <div className="stats-section">
          <div className="stat-item">
            <div className="stat-number">
              <CountUp end={500} suffix="+" />
            </div>
            <div className="stat-label">Active Campus Users</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">
              <CountUp end={20} suffix="+" />
            </div>
            <div className="stat-label">Verified Skill Offerings</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">
              <CountUp end={100} suffix="%" />
            </div>
            <div className="stat-label">Peer-to-Peer Safety</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">
              <CountUp end={24} suffix="/7" />
            </div>
            <div className="stat-label">Platform Availability</div>
          </div>
        </div>
      </RevealOnScroll>

      {}
      <RevealOnScroll>
        <div className="how-it-works-section">
          <h2>How It Works</h2>
          <div className="steps-grid">
            <div className="step-item">
              <div className="step-number">01</div>
              <h3>Create Your Account</h3>
              <p>Sign up with your university email to join the trusted campus network.</p>
            </div>
            <div className="step-connector">→</div>
            <div className="step-item">
              <div className="step-number">02</div>
              <h3>Browse or Apply</h3>
              <p>Find services you need, or apply to become a verified provider and list your skills.</p>
            </div>
            <div className="step-connector">→</div>
            <div className="step-item">
              <div className="step-number">03</div>
              <h3>Book & Connect</h3>
              <p>Book a service with one click, meet your peer on campus, and leave a review.</p>
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {}
      <RevealOnScroll>
        <div className="escrow-section">
          <div className="escrow-graphic-container">
            <img 
              src="/secure_escrow.png" 
              alt="Institutional Shield Safety Escrow" 
              className="escrow-image"
            />
            <div className="escrow-glow-ring"></div>
          </div>
          
          <div className="escrow-text-content">
            <h2>Campus Guard Escrow Safety</h2>
            <p>
              Your transaction security is our top priority. UniConnect integrates institutional-grade escrow systems, guaranteeing peer bookings remain entirely risk-free from request to final hand-off.
            </p>
            <div className="escrow-perks">
              <div className="escrow-perk-item">
                <h4>🔒 Escrow Lock</h4>
                <p>Funds are secured instantly upon booking and released only when you confirm satisfaction.</p>
              </div>
              <div className="escrow-perk-item">
                <h4>🛡️ Verified Peers</h4>
                <p>Every account requires official university verification to prevent bad actors.</p>
              </div>
              <div className="escrow-perk-item">
                <h4>⚖️ Mediation Guard</h4>
                <p>Campus admins act as mediators to resolve disputes instantly and securely.</p>
              </div>
              <div className="escrow-perk-item">
                <h4>⚡ Instant Payouts</h4>
                <p>Service providers receive their hard-earned payments within seconds of approval.</p>
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {}
      <RevealOnScroll>
        <div className="features-section">
          <h2>Why Students Choose UniConnect</h2>
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">🎓</div>
              <h3>Peer-to-Peer Help</h3>
              <p>Get assistance directly from classmates who have taken the same courses and know the material best.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">💼</div>
              <h3>Earn on Campus</h3>
              <p>Turn your skills in writing, coding, or graphic design into earnings without leaving the university.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🛡️</div>
              <h3>Admin Verified</h3>
              <p>All provider applications are carefully approved by system administrators to maintain high service quality.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⚡</div>
              <h3>Instant Booking</h3>
              <p>Book any service with a single click — no waiting, no complicated forms, just immediate campus connection.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📰</div>
              <h3>Campus News Feed</h3>
              <p>Stay updated with official announcements, events, and platform updates from the admin bulletin board.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⭐</div>
              <h3>Transparent Reviews</h3>
              <p>Read honest peer reviews before booking — every completed service can be rated and reviewed publicly.</p>
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {}
      <RevealOnScroll>
        <div className="testimonials-section">
          <h2>Student Stories</h2>
          <div className="testimonials-grid">
            <TiltCard className="testimonial-card">
              <div className="stars">⭐⭐⭐⭐⭐</div>
              <p className="quote">"UniConnect saved me during finals! I found an amazing Python tutor within 10 minutes and we connected right on campus."</p>
              <div className="author">— Sarah Jenkins, <i>Computer Science</i></div>
            </TiltCard>
            <TiltCard className="testimonial-card">
              <div className="stars">⭐⭐⭐⭐⭐</div>
              <p className="quote">"As a graphic design major, I've been able to take on freelance logo projects for student clubs. It's built my portfolio massively!"</p>
              <div className="author">— David Chen, <i>Fine Arts</i></div>
            </TiltCard>
            <TiltCard className="testimonial-card">
              <div className="stars">⭐⭐⭐⭐⭐</div>
              <p className="quote">"The delivery runners are super fast and reliable. I use this all the time when studying late in the library."</p>
              <div className="author">— Maya Patel, <i>Biology</i></div>
            </TiltCard>
          </div>
        </div>
      </RevealOnScroll>

      {}
      <RevealOnScroll>
        <div className="cta-banner">
          <div className="cta-content">
            <h2>Ready to Monetize Your Skills?</h2>
            <p>Join hundreds of students who are already providing services and earning money on campus.</p>
            {!user ? (
              <MagneticButton href="/register" className="btn btn-primary">Sign Up Now</MagneticButton>
            ) : user.role === 'CUSTOMER' ? (
              <MagneticButton href="/apply-provider" className="btn btn-primary">Become a Provider</MagneticButton>
            ) : (
              <MagneticButton href="/provider/create-listing" className="btn btn-primary">Post a New Service</MagneticButton>
            )}
          </div>
          <div className="cta-background-glow"></div>
        </div>
      </RevealOnScroll>

      <Modal isOpen={!!bookModal} onClose={() => setBookModal(null)}>
        <h2>Confirm Booking</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
          You are about to book: <strong style={{ color: 'var(--text-primary)' }}>{bookModal?.title}</strong>
        </p>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Provider: {bookModal?.providerName} · Price: <span className="badge-price">{bookModal?.price} ETB</span>
        </p>

        <div className="flex gap-4 mb-4">
          <button 
            type="button" 
            onClick={() => setCheckoutMode(false)}
            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${!checkoutMode ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            Upload Receipt
          </button>
          <button 
            type="button" 
            onClick={() => setCheckoutMode(true)}
            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${checkoutMode ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            Card Checkout
          </button>
        </div>

        {!checkoutMode ? (
          <div className="form-group">
            <label htmlFor="payment-receipt" style={{ color: 'var(--text-primary)' }}>Upload Payment Receipt (Required)</label>
            <input 
              id="payment-receipt" 
              type="file" 
              accept="image/*" 
              onChange={handleReceiptChange} 
              required 
              style={{ 
                width: '100%', 
                padding: '0.5rem', 
                marginTop: '0.5rem', 
                backgroundColor: 'var(--bg-card)', 
                border: '1px solid var(--border-glass)', 
                borderRadius: '6px',
                color: 'var(--text-primary)'
              }} 
            />
          </div>
        ) : (
          <div className="space-y-4 p-4 bg-gray-900 rounded-lg border border-gray-700">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Card Number</label>
              <input 
                type="text" 
                maxLength="19"
                placeholder="0000 0000 0000 0000"
                value={mockCard}
                onChange={(e) => setMockCard(e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 '))}
                className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-1">Expiry</label>
                <input 
                  type="text" 
                  maxLength="5"
                  placeholder="MM/YY"
                  value={mockExpiry}
                  onChange={(e) => setMockExpiry(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm text-gray-400 mb-1">CVV</label>
                <input 
                  type="password" 
                  maxLength="3"
                  placeholder="123"
                  value={mockCvv}
                  onChange={(e) => setMockCvv(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <p className="text-xs text-yellow-500 italic mt-2">
              Note: This is a mock checkout. Entering any 16-digit card number will generate a mock base64 receipt for the system.
            </p>
          </div>
        )}

        {bookMsg && (
          <div className={bookMsg.includes('success') ? 'form-success' : 'form-error'}>{bookMsg}</div>
        )}
        <div className="modal-actions mt-6">
          <button className="btn btn-ghost" onClick={() => { setBookModal(null); setPaymentReceiptBase64(''); setCheckoutMode(false); }}>Cancel</button>
          <button 
            className="btn btn-primary" 
            onClick={() => {
              if (checkoutMode) {
                if (mockCard.length < 16 || mockExpiry.length < 5 || mockCvv.length < 3) {
                  setBookMsg('Please complete mock card details.');
                  return;
                }
                setPaymentReceiptBase64('data:image/png;base64,mocked_card_payment_receipt'); 
                handleBook(bookModal?.id);
              } else {
                handleBook(bookModal?.id);
              }
            }} 
            disabled={bookLoading}
          >
            {bookLoading ? 'Processing...' : 'Confirm Payment'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
