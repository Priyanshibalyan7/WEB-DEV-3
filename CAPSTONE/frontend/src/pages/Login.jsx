import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notify } from '../components/Toast';
import loginArt from '../assets/login-art.svg';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';
  const needsAuthForProjects = from.startsWith('/projects');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await login(form.email, form.password);
      setForm({ email: '', password: '' });
      notify('Signed in successfully!');
      navigate(from, { replace: true });
    } catch (err) { setError(err.message); notify(err.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <section className="container auth-shell">
      <div className="auth-grid">
        {/* Left: Sign-in form */}
        <div className="panel auth-form-card">
          <p className="eyebrow">Member sign in</p>
          <h2>Welcome back</h2>
          <p className="muted">
            {needsAuthForProjects
              ? 'Please sign in to view open projects and submit proposals.'
              : 'Log in to manage your projects, proposals, and earnings.'}
          </p>
          <form onSubmit={onSubmit} className="stack">
            <label>Email<input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={onChange} required /></label>
            <label>Password<input name="password" type="password" placeholder="••••••••" value={form.password} onChange={onChange} required /></label>
            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
          </form>
          <p className="muted" style={{ margin: 0 }}>
            New to GigHub? <Link to="/register"><strong>Create an account</strong></Link>
          </p>
        </div>

        {/* Right: Bento showcase */}
        <div className="auth-bento">
          <div className="tile auth-art-tile">
            <img src={loginArt} alt="GigHub workspace milestones" className="auth-img" />
            <div>
              <h3>Your workspace awaits</h3>
              <p className="muted" style={{ margin: 0 }}>
                Sign in to unlock member-only project briefs, track active milestones, and review proposals.
              </p>
            </div>
          </div>

          <div className="tile">
            <span className="pill">Status Flow</span>
            <h3 style={{ marginTop: '.6rem' }}>Open → In Progress → Done</h3>
            <p className="muted" style={{ margin: 0, fontSize: '.9rem' }}>
              Clear project lifecycle from first bid to final verified review.
            </p>
          </div>

          <div className="tile">
            <span className="pill">Fair Bidding</span>
            <h3 style={{ marginTop: '.6rem' }}>1 Proposal Per Project</h3>
            <p className="muted" style={{ margin: 0, fontSize: '.9rem' }}>
              Thoughtful, high-signal proposals without spam or noise.
            </p>
          </div>

          <div className="tile dark auth-bento-wide">
            <div>
              <h3 style={{ marginBottom: '.2rem' }}>Live Aggregation Reports</h3>
              <p className="muted" style={{ margin: 0, fontSize: '.9rem' }}>
                Monthly freelancer earnings, client spend summaries, and top-rated talent rankings.
              </p>
            </div>
            <Link to="/freelancers" className="btn btn-light btn-sm">View talent</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
