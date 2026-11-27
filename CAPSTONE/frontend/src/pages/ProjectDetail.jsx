import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { notify } from '../components/Toast';

const FLOW = ['open', 'in_progress', 'completed'];

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [p, setP] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [bid, setBid] = useState({ coverLetter: '', bidAmount: '', deliveryDays: '' });
  const [rev, setRev] = useState({ rating: 5, comment: '' });

  const isOwner = user?.role === 'client' && p?.client?._id === user.id;
  const note = (type, text) => setMsg({ type, text });

  const load = useCallback(async () => {
    try {
      const proj = await api(`/projects/${id}`);
      setP(proj);
      if (user?.role === 'client' && proj.client._id === user.id) setProposals(await api(`/projects/${id}/proposals`));
    } catch (e) { note('error', e.message); }
  }, [id, user]);
  useEffect(() => { load(); }, [load]);

  const act = async (fn, ok) => {
    try { await fn(); note('ok', ok); notify(ok); await load(); }
    catch (e) { const m = e.message.includes('Duplicate') ? 'You have already done this.' : e.message; note('error', m); notify(m, 'error'); }
  };
  const sendProposal = (e) => {
    e.preventDefault();
    act(async () => {
      await api(`/projects/${id}/proposals`, { method: 'POST', body: { ...bid, bidAmount: +bid.bidAmount, deliveryDays: +bid.deliveryDays } });
      setBid({ coverLetter: '', bidAmount: '', deliveryDays: '' });
    }, 'Proposal sent!');
  };
  const remove = async () => { if (confirm('Delete this project?')) { await api(`/projects/${id}`, { method: 'DELETE' }); notify('Project deleted'); navigate('/dashboard'); } };

  if (!p) return <div className="center muted">{msg.text || 'Loading…'}</div>;

  const stepIndex = FLOW.indexOf(p.status);

  return (
    <section className="container">
      <Link to="/projects" className="muted" style={{ fontSize: '.9rem' }}>← Back to projects</Link>

      <div className="detail-grid" style={{ marginTop: '1rem' }}>
        {/* Left: Brief, proposal form & proposals */}
        <div>
          <span className={`pill status-${p.status}`}>{p.status.replace('_', ' ')}</span>
          <h2 style={{ marginTop: '.6rem' }}>{p.title}</h2>
          <p className="body">{p.description}</p>
          <div className="tags">{p.skills.map((s) => <span key={s}>{s}</span>)}</div>

          {msg.text && <p className={msg.type === 'error' ? 'error' : 'okmsg'} style={{ marginTop: '1rem' }}>{msg.text}</p>}

          {user?.role === 'freelancer' && p.status === 'open' && (
            <form onSubmit={sendProposal} className="stack panel">
              <h3>Send a proposal</h3>
              <label>Cover letter<textarea rows="4" value={bid.coverLetter} onChange={(e) => setBid({ ...bid, coverLetter: e.target.value })} required /></label>
              <div className="two">
                <label>Your bid (USD)<input type="number" min="1" value={bid.bidAmount} onChange={(e) => setBid({ ...bid, bidAmount: e.target.value })} required /></label>
                <label>Delivery (days)<input type="number" min="1" value={bid.deliveryDays} onChange={(e) => setBid({ ...bid, deliveryDays: e.target.value })} required /></label>
              </div>
              <button className="btn btn-primary">Submit proposal</button>
            </form>
          )}

          {isOwner && (
            <>
              {p.status === 'completed' && (
                <form className="stack panel" onSubmit={(e) => {
                  e.preventDefault();
                  act(async () => {
                    await api(`/projects/${id}/review`, { method: 'POST', body: { ...rev, rating: +rev.rating } });
                    setRev({ rating: 5, comment: '' });
                  }, 'Review saved');
                }}>
                  <h3>Review the freelancer</h3>
                  <label>Rating<select value={rev.rating} onChange={(e) => setRev({ ...rev, rating: e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
                  <label>Comment<textarea rows="3" value={rev.comment} onChange={(e) => setRev({ ...rev, comment: e.target.value })} /></label>
                  <button className="btn btn-primary">Submit review</button>
                </form>
              )}

              <h3 className="gap">Proposals ({proposals.length})</h3>
              {proposals.length === 0 && <p className="muted">No proposals received yet.</p>}
              {proposals.map((pr) => (
                <div className="card" key={pr._id}>
                  <div className="row between"><h3>{pr.freelancer.name}</h3><span className="pill">{pr.status}</span></div>
                  {pr.freelancer.headline && <p className="muted" style={{ margin: 0 }}>{pr.freelancer.headline}</p>}
                  <p style={{ margin: 0 }}>{pr.coverLetter}</p>
                  <div className="row between">
                    <strong>${pr.bidAmount} · {pr.deliveryDays} days</strong>
                    {p.status === 'open' && (
                      <button className="btn btn-primary btn-sm" onClick={() => act(() => api(`/proposals/${pr._id}/accept`, { method: 'PATCH' }), 'Freelancer hired')}>
                        Accept proposal
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Right: Sticky summary sidebar */}
        <aside className="panel detail-side">
          <span className="muted" style={{ fontSize: '.82rem' }}>Project budget</span>
          <strong className="big" style={{ color: 'var(--accent)' }}>${p.budget.toLocaleString()}</strong>

          <div className="detail-meta">
            <div><span className="muted">Client</span><strong>{p.client?.name}</strong></div>
            <div><span className="muted">Deadline</span><strong>{new Date(p.deadline).toLocaleDateString()}</strong></div>
            {p.hiredFreelancer && <div><span className="muted">Hired</span><strong>{p.hiredFreelancer.name}</strong></div>}
          </div>

          <div>
            <span className="muted" style={{ fontSize: '.82rem', display: 'block', marginBottom: '.5rem' }}>Status flow</span>
            <div className="status-flow">
              {FLOW.map((s, idx) => (
                <div key={s} className={`flow-step ${idx <= stepIndex ? 'active' : ''}`}>
                  <span className="flow-dot" />
                  <span>{s.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>

          {isOwner && (
            <div className="stack" style={{ margin: '.5rem 0 0' }}>
              {p.status === 'in_progress' && (
                <button className="btn btn-primary" onClick={() => act(() => api(`/projects/${id}/complete`, { method: 'PATCH' }), 'Marked complete')}>
                  Mark complete
                </button>
              )}
              {p.status !== 'in_progress' && (
                <button className="btn btn-ghost" onClick={remove}>Delete project</button>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
