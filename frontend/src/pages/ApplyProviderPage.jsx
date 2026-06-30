import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function ApplyProviderPage() {
  const [skills, setSkills] = useState('');
  const [portfolioLinks, setPortfolioLinks] = useState('');
  const [idCardBase64, setIdCardBase64] = useState('');
  const [photoBase64, setPhotoBase64] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e, setBase64Str) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { 
        setError('File size exceeds 2MB limit. Please upload a smaller image.');
        e.target.value = null;
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Str(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!idCardBase64 || !photoBase64) {
      setError('Please upload both your ID Card and a recent photo.');
      return;
    }

    setLoading(true);
    try {
      await api.applyAsProvider({ skills, portfolioLinks, idCardBase64, photoBase64 });
      setSuccess('Application submitted! An admin will review your request.');
    } catch (err) {
      setError(err.message || 'Application failed');
    }
    setLoading(false);
  };

  return (
    <div className="form-container">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Become a Provider</h1>
        <p className="form-subtitle">Apply to offer your services on UniConnect</p>

        <div className="form-group">
          <label htmlFor="ap-skills">Skills</label>
          <textarea id="ap-skills" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Describe your skills (e.g. Tutoring in Calculus, Python, Graphic Design)" required />
        </div>

        <div className="form-group">
          <label htmlFor="ap-links">Portfolio Links (optional)</label>
          <input id="ap-links" type="text" value={portfolioLinks} onChange={(e) => setPortfolioLinks(e.target.value)} placeholder="https://your-portfolio.com" />
        </div>

        <div className="form-group">
          <label htmlFor="ap-id">Upload University ID Card</label>
          <input id="ap-id" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setIdCardBase64)} required />
        </div>

        <div className="form-group">
          <label htmlFor="ap-photo">Upload Recent Photo</label>
          <input id="ap-photo" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setPhotoBase64)} required />
        </div>

        {error && <div className="form-error">{error}</div>}
        {success && <div className="form-success">{success}</div>}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading || !!success}>
          {loading ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
}
