import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isLight, setIsLight] = useState(() => localStorage.getItem('theme') === 'light');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    if (isLight) {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [isLight]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.getNotifications();
      setNotifications(res);
    } catch (e) {
      console.error(e);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.markAllNotificationsRead();
      fetchNotifications();
      setShowNotifications(false);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTheme = () => {
    setIsLight(!isLight);
    localStorage.setItem('theme', !isLight ? 'light' : 'dark');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  const handleLogout = async () => {
    try { await api.logout(); } catch {}
    logout();
    navigate('/login');
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">UniConnect</Link>
      <div className="navbar-links">
        <Link to="/" className={isActive('/')}>Listings</Link>
        <Link to="/news" className={isActive('/news')}>News</Link>

        {!user && (
          <>
            <Link to="/login" className={isActive('/login')}>Login</Link>
            <Link to="/register" className={isActive('/register')}>Register</Link>
          </>
        )}

        {user?.role === 'CUSTOMER' && (
          <>
            <Link to="/bookings" className={isActive('/bookings')}>My Bookings</Link>
            <Link to="/apply-provider" className={isActive('/apply-provider')}>Become Provider</Link>
          </>
        )}

        {user?.role === 'SERVICE_PROVIDER' && (
          <>
            <Link to="/provider/create-listing" className={isActive('/provider/create-listing')}>New Listing</Link>
            <Link to="/provider/manage-listings" className={isActive('/provider/manage-listings')}>Manage Listings</Link>
            <Link to="/provider/bookings" className={isActive('/provider/bookings')}>Requests</Link>
          </>
        )}

        {user?.role === 'ADMIN' && (
          <>
            <Link to="/admin/dashboard" className={isActive('/admin/dashboard')}>Dashboard</Link>
            <Link to="/admin/applications" className={isActive('/admin/applications')}>Applications</Link>
            <Link to="/admin/create-news" className={isActive('/admin/create-news')}>Post News</Link>
          </>
        )}

        {user && (
          <>
            <Link to="/chat" className={isActive('/chat')}>Messages</Link>
            
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 hover:bg-gray-800 rounded-full transition-colors flex items-center justify-center border-none bg-transparent cursor-pointer"
                style={{ fontSize: '1.2rem' }}
              >
                🔔
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full transform translate-x-1/4 -translate-y-1/4 shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden flex flex-col max-h-[400px]">
                  <div className="p-3 border-b border-gray-700 flex justify-between items-center bg-gray-800">
                    <h4 className="text-white font-semibold m-0">Notifications</h4>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} className="text-indigo-400 text-xs hover:text-indigo-300 bg-transparent border-none cursor-pointer">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="overflow-y-auto custom-scrollbar flex-1">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">No notifications yet.</div>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          onClick={() => !notif.isRead && markAsRead(notif.id)}
                          className={`p-3 border-b border-gray-800/50 cursor-pointer transition-colors ${!notif.isRead ? 'bg-indigo-900/20 hover:bg-indigo-900/30' : 'hover:bg-gray-800'}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <strong className={`text-sm ${!notif.isRead ? 'text-indigo-300' : 'text-gray-300'}`}>{notif.title}</strong>
                            {!notif.isRead && <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1 flex-shrink-0"></span>}
                          </div>
                          <p className="text-xs text-gray-400 m-0 leading-relaxed">{notif.content}</p>
                          <div className="text-[10px] text-gray-500 mt-1.5">
                            {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link to="/settings" className={isActive('/settings')}>Settings</Link>
            <span className="nav-role-badge">{user.role?.replace('_', ' ')}</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}

        <button onClick={toggleTheme} className="theme-toggle-btn" title="Toggle light/dark theme" style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}>
          {isLight ? '🌙' : '☀️'}
        </button>
      </div>
    </nav>
  );
}
