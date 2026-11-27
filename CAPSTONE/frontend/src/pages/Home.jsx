import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import CountUp from '../components/CountUp';
import useReveal from '../hooks/useReveal';
import useParallax from '../hooks/useParallax';

const SKILLS = ['react', 'node', 'design', 'mongodb', 'writing', 'seo', 'video', 'python'];

const ROLES = [
  {
    badge: 'Client',
    title: 'Post & Hire',
    points: [
      'Publish projects with budget, required skills, and deadline',
      'Compare freelancer proposals side by side',
      'Accept one proposal to move status to In Progress',
      'Mark work Completed and leave verified reviews',
    ],
  },
  {
    badge: 'Freelancer',
    title: 'Bid & Earn',
    points: [
      'Create a profile with bio, skills, and hourly rate',
      'Submit one focused proposal per open project',
      'Track active jobs and proposal statuses',
      'Monitor monthly earnings via aggregation reports',
    ],
  },
  {
    badge: 'Admin',
    title: 'Oversee & Moderate',
    points: [
      'Real-time overview of projects by status & budget',
      'Top-demanded skills across the marketplace',
      'User directory with role breakdown and moderation',
      'Maintain platform quality and trust',
    ],
  },
];

export default function Home() {
  const { user } = useAuth();
  const [top, setTop] = useState([]);
  useEffect(() => { api('/reports/top-freelancers', { auth: false }).then(setTop).catch(() => {}); }, []);
  useReveal([top.length]);
  useParallax();

  return (
    <>
      {/* ---------- Hero with parallax blobs ---------- */}
      <section className="hero-wrap">
        <div className="blob b1" data-speed="0.12" />
        <div className="blob b2" data-speed="-0.08" />
        <div className="blob b3" data-speed="0.06" />
        <div className="container hero">
          <p className="eyebrow live-badge" data-reveal><span className="pulse-dot" />GigHub · Freelance Marketplace</p>
          <h1 data-reveal style={{ '--d': '80ms' }}>Great work,<br /><span className="grad-text">less noise.</span></h1>
          <p className="lead" data-reveal style={{ '--d': '160ms' }}>
            Post a project with clear budget and deadlines, receive focused proposals, and hire with confidence.
          </p>
          <div className="row" data-reveal style={{ '--d': '240ms' }}>
            <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary">
              {user ? 'Open workspace' : 'Start hiring'}
            </Link>
            <Link to={user ? '/projects' : '/login'} className="btn btn-ghost">
              {user ? 'Browse projects' : 'Sign in to view projects'}
            </Link>
          </div>
          <div className="trust-strip" data-reveal style={{ '--d': '300ms' }}>
            <span>Role-based: Client · Freelancer · Admin</span>
            <span>1 Proposal per project</span>
            <span>Verified completion reviews</span>
            <span>Live earnings analytics</span>
          </div>
        </div>
      </section>

      {/* ---------- Bento grid ---------- */}
      <section className="container">
        <p className="eyebrow" data-reveal>Why GigHub</p>
        <h2 data-reveal>Everything you need,<br />nothing you don’t.</h2>
        <div className="bento">
          <article className="tile t-wide tall" data-reveal>
            <h3>Post once. Hear from the best.</h3>
            <p className="muted">Describe your project with budget, skills, and deadline — compare proposals side by side.</p>
            <div className="fan">
              {[['Aisha', '$420 · 6 days'], ['Marco', '$380 · 8 days'], ['Lena', '$450 · 5 days']].map(([n, m]) => (
                <div className="mini" key={n}><b>{n}</b><span>{m}</span></div>
              ))}
            </div>
          </article>

          <article className="tile t-wide" data-reveal style={{ '--d': '100ms' }}>
            <div className="stats">
              <div><strong><CountUp to={12400} suffix="+" /></strong><span className="muted">projects posted</span></div>
              <div><strong><CountUp to={98} suffix="%" /></strong><span className="muted">hire again</span></div>
              <div><strong><CountUp to={4} suffix=" min" /></strong><span className="muted">to first proposal</span></div>
            </div>
          </article>

          <article className="tile t-third" data-reveal style={{ '--d': '60ms' }}>
            <h3>Every skill</h3>
            <div className="chips">
              {SKILLS.map((s, i) => <span key={s} style={{ '--i': i }}>{s}</span>)}
            </div>
          </article>

          <article className="tile t-third" data-reveal style={{ '--d': '140ms' }}>
            <h3>Top rated</h3>
            {top.length ? top.slice(0, 3).map((f) => (
              <div className="row between pr" key={f._id}><span>{f.name}</span><span className="star">★ {f.avgRating}</span></div>
            )) : <p className="muted">Ratings appear after the first completed project.</p>}
          </article>

          <article className="tile t-third" data-reveal style={{ '--d': '220ms' }}>
            <h3>Pay when happy</h3>
            <p className="muted">Track status from open to in progress, and mark complete only when satisfied.</p>
            <div className="check" aria-hidden="true">✓</div>
          </article>

          <article className="tile t-full dark" data-reveal>
            <div>
              <h3>Ready when you are.</h3>
              <p className="muted">Sign in to browse open projects or create a free account in under a minute.</p>
            </div>
            <Link to={user ? '/projects' : '/register'} className="btn btn-light">
              {user ? 'Explore projects' : 'Get started'}
            </Link>
          </article>
        </div>
      </section>

      {/* ---------- Built for every role ---------- */}
      <section className="container">
        <p className="eyebrow" data-reveal>Built for every role</p>
        <h2 data-reveal>One platform, three dedicated workspaces.</h2>
        <div className="grid">
          {ROLES.map((r, i) => (
            <article className={`card role-card role-${r.badge.toLowerCase()}`} key={r.badge} data-reveal style={{ '--d': `${i * 90}ms` }}>
              <span className="pill" style={{ width: 'fit-content' }}>{r.badge}</span>
              <h3>{r.title}</h3>
              <ul className="role-list">
                {r.points.map((pt) => <li key={pt}>{pt}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- Top-rated talent ---------- */}
      <section className="container">
        <div className="row between" data-reveal>
          <div>
            <p className="eyebrow">Verified talent</p>
            <h2>Top-rated freelancers</h2>
          </div>
          <Link to="/freelancers" className="btn btn-ghost">Explore all talent</Link>
        </div>
        {top.length ? (
          <div className="grid">
            {top.map((f, i) => (
              <Link to="/freelancers" className="card" key={f._id} data-reveal style={{ '--d': `${i * 80}ms` }}>
                <div className="row between">
                  <h3>{f.name}</h3>
                  <span className="star">★ {f.avgRating} ({f.reviews})</span>
                </div>
                <p className="muted" style={{ margin: 0 }}>{f.headline || 'Verified GigHub freelancer'}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="panel gap" data-reveal>
            <p className="muted" style={{ margin: 0 }}>
              Top-rated freelancers appear here automatically once projects are completed and reviewed.{' '}
              <Link to="/freelancers">Browse the talent directory →</Link>
            </p>
          </div>
        )}
      </section>

      {/* ---------- Steps ---------- */}
      <section className="container">
        <p className="eyebrow" data-reveal>How it works</p>
        <h2 data-reveal>From brief to verified review.</h2>
        <div className="steps">
          {[
            ['01', 'Post', 'Share the scope, budget, required skills, and deadline.'],
            ['02', 'Compare', 'Review freelancer profiles and one proposal per project.'],
            ['03', 'Hire', 'Accept a proposal — status moves from Open to In Progress.'],
            ['04', 'Review', 'Mark Completed, leave a rating, and update earnings reports.'],
          ].map(([n, t, d], i) => (
            <div className="step" key={n} data-reveal style={{ '--d': `${i * 120}ms` }}>
              <span className="num">{n}</span><h3>{t}</h3><p className="muted">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
