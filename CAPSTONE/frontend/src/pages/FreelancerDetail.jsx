import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';

export default function FreelancerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('assigned');
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/freelancers/${id}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <section className="container"><p className="error">{error}</p><Link to="/freelancers">← Back to talent</Link></section>;
  if (!data) return <div className="center muted">Loading freelancer profile…</div>;

  const { freelancer: f, assignedProjects, matchingProjects, reviews } = data;

  const renderProject = (p) => (
    <Link key={p._id} to={`/projects/${p._id}`} className="card project-card">
      <div className="row between">
        <span className={`pill status-${p.status}`}>{p.status.replace('_', ' ')}</span>
        <span className="deadline-tag">Due {new Date(p.deadline).toLocaleDateString()}</span>
      </div>
      <div>
        <h3>{p.title}</h3>
        <p className="muted clamp">{p.description}</p>
      </div>
      <div className="tags">{p.skills.slice(0, 4).map((s) => <span key={s}>{s}</span>)}</div>
      <div className="project-foot">
        <span className="muted">{p.client?.name || 'Client'}</span>
        <strong className="budget-tag">${p.budget.toLocaleString()}</strong>
      </div>
    </Link>
  );

  return (
    <section className="container">
      <Link to="/freelancers" className="muted" style={{ fontSize: '.9rem' }}>← Back to talent directory</Link>

      <div className="panel" style={{ marginTop: '1rem' }}>
        <div className="row between">
          <div>
            <p className="eyebrow" style={{ marginBottom: '.4rem' }}>Freelancer Profile</p>
            <h2>{f.name}</h2>
            {f.headline && <p className="muted" style={{ margin: '0 0 .5rem', fontSize: '1.05rem' }}>{f.headline}</p>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <strong className="big" style={{ color: 'var(--accent)' }}>
              {f.hourlyRate ? `$${f.hourlyRate}/hr` : 'Negotiable'}
            </strong>
            <span className="star">
              {f.reviewCount > 0 ? `★ ${f.avgRating} (${f.reviewCount} reviews)` : 'No reviews yet'}
            </span>
          </div>
        </div>

        {f.bio && <p className="body" style={{ marginBlock: '1rem' }}>{f.bio}</p>}
        {f.skills?.length > 0 && (
          <div className="tags">{f.skills.map((s) => <span key={s}>{s}</span>)}</div>
        )}
      </div>

      {/* Separate tabs for Assigned/Completed Projects, Matching Open Projects, and Reviews */}
      <div className="row gap" style={{ marginBottom: '1rem' }}>
        <button className={`btn btn-sm ${tab === 'assigned' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('assigned')}>
          Hired &amp; Completed Projects ({assignedProjects.length})
        </button>
        <button className={`btn btn-sm ${tab === 'matching' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('matching')}>
          Matching Open Projects ({matchingProjects.length})
        </button>
        <button className={`btn btn-sm ${tab === 'reviews' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('reviews')}>
          Reviews ({reviews.length})
        </button>
      </div>

      {tab === 'assigned' && (
        assignedProjects.length
          ? <div className="grid">{assignedProjects.map(renderProject)}</div>
          : <div className="panel"><p className="muted" style={{ margin: 0 }}>This freelancer has no assigned or completed projects yet.</p></div>
      )}

      {tab === 'matching' && (
        matchingProjects.length
          ? <div className="grid">{matchingProjects.map(renderProject)}</div>
          : <div className="panel"><p className="muted" style={{ margin: 0 }}>No open projects currently match this freelancer&apos;s skills.</p></div>
      )}

      {tab === 'reviews' && (
        reviews.length ? (
          <div className="grid">
            {reviews.map((r) => (
              <div key={r._id} className="card">
                <div className="row between">
                  <strong>{r.client?.name || 'Client'}</strong>
                  <span className="star">★ {r.rating}</span>
                </div>
                {r.project?.title && <span className="muted" style={{ fontSize: '.82rem' }}>{r.project.title}</span>}
                {r.comment && <p style={{ margin: 0 }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        ) : <div className="panel"><p className="muted" style={{ margin: 0 }}>No reviews yet.</p></div>
      )}
    </section>
  );
}
