import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notify } from '../components/Toast';
import signupArt from '../assets/signup-art.svg';

const PERKS = {
  client: [
    'Post projects with budget, required skills & deadline',
    'Compare freelancer proposals side by side',
    'Accept one proposal & leave a verified review on completion',
  ],
  freelancer: [
    'Build a public profile with headline, skills & hourly rate',
    'Submit one tailored proposal per open project',
    'Track monthly earnings & earn top-rated badges',
  ],
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setBusy(true);
    try {
      await register(form);
      setForm({ name: '', email: '', password: '', role: 'client' });
      notify('Account created! Welcome to Gighub.');
      navigate('/dashboard', { replace: true });
    } catch (err) { setError(err.message); notify(err.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <section className="container auth-shell">
      <div className="auth-grid auth-reverse">
        {/* Left: Role & Collaboration Bento */}
        <div className="auth-bento">
          <div className="tile auth-art-tile">
            <img src={signupArt} alt="Client and freelancer collaboration" className="auth-img" />
            <div>
              <span className="pill">{form.role === 'client' ? 'Hiring Mode' : 'Freelancer Mode'}</span>
              <h3 style={{ marginTop: '.5rem' }}>
                {form.role === 'client' ? 'Hire with confidence' : 'Find meaningful work'}
              </h3>
              <ul className="role-list" style={{ marginTop: '.5rem' }}>
                {PERKS[form.role].map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          </div>

          <div className="tile">
            <span className="pill">Sample Brief</span>
            <h3 style={{ marginTop: '.55rem' }}>E-commerce API &amp; UI</h3>
            <p className="muted" style={{ margin: '0 0 .6rem', fontSize: '.88rem' }}>React · Node · MongoDB</p>
            <strong style={{ color: 'var(--accent)' }}>$1,800 · 14 days</strong>
          </div>

          <div className="tile">
            <span className="pill">3 Roles</span>
            <h3 style={{ marginTop: '.55rem' }}>Client · Freelancer · Admin</h3>
            <p className="muted" style={{ margin: 0, fontSize: '.88rem' }}>
              Dedicated dashboards tailored to your exact role.
            </p>
          </div>
        </div>

        {/* Right: Sign-up form */}
        <div className="panel auth-form-card">
          <p className="eyebrow">Join GigHub</p>
          <h2>Create your account</h2>
          <p className="muted">Choose how you want to use GigHub.</p>
          <form onSubmit={onSubmit} className="stack">
            <div className="seg">
              {[
                ['client', 'I want to hire', 'Post projects & hire'],
                ['freelancer', 'I want to work', 'Send proposals & earn'],
              ].map(([r, label, sub]) => (
                <label key={r} className={form.role === r ? 'on' : ''}>
                  <input type="radio" name="role" value={r} checked={form.role === r} onChange={onChange} />
                  <strong>{label}</strong>
                  <span className="seg-sub">{sub}</span>
                </label>
              ))}
            </div>
            <label>Full name<input name="name" placeholder="Alex Rivera" value={form.name} onChange={onChange} required /></label>
            <label>Email<input name="email" type="email" placeholder="alex@example.com" value={form.email} onChange={onChange} required /></label>
            <label>Password<input name="password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={onChange} required /></label>
            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
          </form>
          <p className="muted" style={{ margin: 0 }}>
            Already registered? <Link to="/login"><strong>Log in</strong></Link>
          </p>
        </div>
      </div>
    </section>
  );
}
