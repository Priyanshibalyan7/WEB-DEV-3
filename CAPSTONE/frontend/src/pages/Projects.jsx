import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Projects() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [skills, setSkills] = useState('');
  const [status, setStatus] = useState('open');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => { // debounce search
      const params = new URLSearchParams({ page, limit: 9, status, sort });
      if (q.trim()) params.set('q', q.trim());
      if (skills.trim()) params.set('skills', skills.trim());
      api(`/projects?${params.toString()}`)
        .then((res) => { setData(res); setError(''); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 280);
    return () => clearTimeout(t);
  }, [q, skills, status, sort, page]);

  const daysLeft = (d) => {
    const diff = Math.ceil((new Date(d) - new Date()) / 86400000);
    if (diff < 0) return 'Past due';
    if (diff === 0) return 'Due today';
    return `${diff}d left`;
  };

  return (
    <section className="container">
      <div className="row between">
        <div>
          <p className="eyebrow">Marketplace</p>
          <div className="row">
            <h2>Projects</h2>
            <span className="pill">{data.total ?? data.items.length} found</span>
          </div>
          <p className="muted" style={{ margin: '.25rem 0 0' }}>
            Explore active briefs, budgets, required skills, and deadlines.
          </p>
        </div>
        {user?.role === 'client' && (
          <Link to="/projects/new" className="btn btn-primary">+ Post a project</Link>
        )}
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search title or description…"
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <input
          placeholder="Filter skills (e.g. react, node)"
          value={skills}
          onChange={(e) => { setSkills(e.target.value); setPage(1); }}
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="open">Open projects</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="-createdAt">Newest first</option>
          <option value="-budget">Highest budget</option>
          <option value="budget">Lowest budget</option>
          <option value="deadline">Nearest deadline</option>
        </select>
      </div>

      {error && <p className="error gap">{error}</p>}
      {loading ? (
        <p className="muted gap">Loading projects…</p>
      ) : (
        <div className="grid">
          {data.items.map((p) => (
            <Link key={p._id} to={`/projects/${p._id}`} className="card project-card">
              <div className="row between">
                <span className={`pill status-${p.status}`}>{p.status.replace('_', ' ')}</span>
                <span className="deadline-tag">{daysLeft(p.deadline)}</span>
              </div>

              <div>
                <h3>{p.title}</h3>
                <p className="muted clamp">{p.description}</p>
              </div>

              <div className="tags">
                {p.skills.slice(0, 4).map((s) => <span key={s}>{s}</span>)}
                {p.skills.length > 4 && <span>+{p.skills.length - 4}</span>}
              </div>

              <div className="project-foot">
                <div className="client-chip">
                  <span className="avatar-dot">{(p.client?.name || 'C')[0].toUpperCase()}</span>
                  <span className="muted">{p.client?.name || 'Client'}</span>
                </div>
                <strong className="budget-tag">${p.budget.toLocaleString()}</strong>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && !data.items.length && !error && (
        <div className="panel gap">
          <p className="muted" style={{ margin: 0 }}>No projects match your current filters.</p>
        </div>
      )}

      <div className="row center-row">
        <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span className="muted">{page} / {data.pages || 1}</span>
        <button className="btn btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </section>
  );
}
