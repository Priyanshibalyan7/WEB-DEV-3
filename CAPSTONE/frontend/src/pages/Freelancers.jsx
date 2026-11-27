import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Freelancers() {
  const [skill, setSkill] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openReviews, setOpenReviews] = useState({});

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      const qs = skill.trim() ? `?skill=${encodeURIComponent(skill.trim())}` : '';
      api(`/freelancers${qs}`, { auth: false })
        .then((res) => { setItems(res); setError(''); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [skill]);

  const toggleReviews = async (id) => {
    if (openReviews[id]) {
      setOpenReviews((prev) => ({ ...prev, [id]: null }));
      return;
    }
    try {
      const list = await api(`/freelancers/${id}/reviews`, { auth: false });
      setOpenReviews((prev) => ({ ...prev, [id]: list }));
    } catch {
      setOpenReviews((prev) => ({ ...prev, [id]: [] }));
    }
  };

  return (
    <section className="container">
      <p className="eyebrow">Talent directory</p>
      <h2>Top-rated freelancers</h2>
      <p className="muted">Browse verified profiles, hourly rates, and client reviews.</p>

      <input
        className="search"
        placeholder="Filter by skill (e.g. react, node, design)…"
        value={skill}
        onChange={(e) => setSkill(e.target.value)}
      />

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted gap">Loading talent…</p>
      ) : (
        <div className="grid">
          {items.map((f) => (
            <div key={f._id} className="card">
              <div className="row between">
                <h3>{f.name}</h3>
                <span className="star">
                  {f.reviewCount > 0 ? `★ ${f.avgRating} (${f.reviewCount})` : 'New'}
                </span>
              </div>
              {f.headline && <p className="muted" style={{ margin: 0 }}>{f.headline}</p>}
              {f.bio && <p className="clamp">{f.bio}</p>}
              <div className="row between">
                <strong>{f.hourlyRate ? `$${f.hourlyRate}/hr` : 'Rate negotiable'}</strong>
                <div className="row" style={{ gap: '.45rem' }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleReviews(f._id)}
                  >
                    {openReviews[f._id] ? 'Hide reviews' : `Reviews (${f.reviewCount || 0})`}
                  </button>
                  <Link to={`/freelancers/${f._id}`} className="btn btn-primary btn-sm">
                    Projects →
                  </Link>
                </div>
              </div>
              {f.skills?.length > 0 && (
                <div className="tags">
                  {f.skills.map((s) => <span key={s}>{s}</span>)}
                </div>
              )}

              {openReviews[f._id] && (
                <div className="reviews-box">
                  {openReviews[f._id].length === 0 ? (
                    <p className="muted" style={{ margin: 0, fontSize: '.85rem' }}>No reviews yet.</p>
                  ) : (
                    openReviews[f._id].map((r) => (
                      <div key={r._id} className="review-item">
                        <div className="row between">
                          <strong>{r.client?.name || 'Client'}</strong>
                          <span className="star">★ {r.rating}</span>
                        </div>
                        {r.project?.title && (
                          <span className="muted" style={{ fontSize: '.78rem' }}>{r.project.title}</span>
                        )}
                        {r.comment && <p style={{ margin: '.25rem 0 0', fontSize: '.88rem' }}>{r.comment}</p>}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && !items.length && !error && (
        <p className="muted gap">No freelancers match that skill yet.</p>
      )}
    </section>
  );
}
