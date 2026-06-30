import { useState, useEffect } from 'react';
import { api } from '../api/client';

export default function SettingsPage() {
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [profileImageBase64, setProfileImageBase64] = useState('');
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.getMyProfile();
        setFullName(res.fullName || '');
        setBio(res.bio || '');
        setProfileImageBase64(res.profileImageBase64 || '');
      } catch (err) {
        setProfileMsg('Failed to load profile details.');
      }
    };
    fetchProfile();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImageBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg('');
    try {
      const updated = await api.updateMyProfile({ fullName, bio, profileImageBase64 });
      setProfileMsg('Profile updated successfully!');
      
      const localUser = localStorage.getItem('user');
      if (localUser) {
        const parsed = JSON.parse(localUser);
        parsed.fullName = updated.fullName;
        localStorage.setItem('user', JSON.stringify(parsed));
      }
    } catch (err) {
      setProfileMsg(err.message || 'Failed to update profile.');
    }
    setProfileLoading(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMsg('New passwords do not match.');
      return;
    }
    setPasswordLoading(true);
    setPasswordMsg('');
    try {
      await api.changePassword({ oldPassword, newPassword });
      setPasswordMsg('Password updated successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordMsg(err.message || 'Failed to change password.');
    }
    setPasswordLoading(false);
  };

  return (
    <div className="page" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <h1>Settings & Profile</h1>
        <p>Manage your account settings, public profile bio, and login security</p>
      </div>

      <div className="auth-card" style={{ marginBottom: '2rem', width: '100%', padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Profile Information
        </h2>
        
        <form onSubmit={handleUpdateProfile}>
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ position: 'relative', width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', background: '#1e293b', border: '2px solid var(--accent-indigo)' }}>
              {profileImageBase64 ? (
                <img src={profileImageBase64} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '2rem' }}>
                  {fullName ? fullName.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
            </div>
            <div>
              <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
                Upload New Image
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>PNG, JPG, or GIF up to 2MB</p>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="fullname">Full Name</label>
            <input
              type="text"
              id="fullname"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="bio">About Me (Bio)</label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other students about yourself, your skills, or services you offer..."
              style={{ minHeight: '120px' }}
            />
          </div>

          {profileMsg && (
            <div className={profileMsg.includes('successfully') ? 'form-success' : 'form-error'} style={{ marginBottom: '1rem' }}>
              {profileMsg}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={profileLoading}>
            {profileLoading ? 'Saving...' : 'Save Profile Details'}
          </button>
        </form>
      </div>

      <div className="auth-card" style={{ width: '100%', padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', background: 'var(--gradient-cyan-blue)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Change Password
        </h2>

        <form onSubmit={handleChangePassword}>
          <div className="form-group">
            <label htmlFor="old-password">Current Password</label>
            <input
              type="password"
              id="old-password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-password">New Password</label>
            <input
              type="password"
              id="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password">Confirm New Password</label>
            <input
              type="password"
              id="confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {passwordMsg && (
            <div className={passwordMsg.includes('successfully') ? 'form-success' : 'form-error'} style={{ marginBottom: '1rem' }}>
              {passwordMsg}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={passwordLoading}>
            {passwordLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
