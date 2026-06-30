import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function NewsPage() {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await api.getNews(`page=${page}&size=10&sort=createdAt,desc`);
      setArticles(res.content || []);
      setTotalPages(res.totalPages || 0);
    } catch { setArticles([]); }
    setLoading(false);
  };

  useEffect(() => {
    fetchNews();
  }, [page]);

  const handleDeleteNews = async (newsId) => {
    if (!window.confirm("Are you sure you want to delete this news article?")) return;
    try {
      await api.deleteNewsAdmin(newsId);
      await fetchNews();
    } catch (err) {
      alert(err.message || 'Failed to delete news');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Campus News</h1>
        <p>Stay updated with the latest announcements</p>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : articles.length === 0 ? (
        <div className="empty-state">
          <h3>No news articles yet</h3>
          <p>Check back later for updates</p>
        </div>
      ) : (
        <>
          <div className="card-grid">
            {articles.map((article) => (
              <div key={article.id} className="card">
                <div className="card-meta">
                  <span className="badge badge-category">{article.category}</span>
                </div>
                <div className="card-title">{article.title}</div>
                <div className="card-description" style={{ WebkitLineClamp: 5 }}>{article.content}</div>
                <div className="card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {article.createdAt ? new Date(article.createdAt).toLocaleDateString() : ''}
                  </span>
                  {user?.role === 'ADMIN' && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteNews(article.id)}>
                      Delete
                    </button>
                  )}
                </div>
              </div>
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
    </div>
  );
}
