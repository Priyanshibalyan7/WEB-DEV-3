import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { notify } from '../components/Toast';
import CountUp from '../components/CountUp';

const Stat = ({ label, value, prefix = '' }) => (
  <div className="card"><span className="muted">{label}</span><strong className="big">{prefix}<CountUp to={value} /></strong></div>
);
const sum = (rows, key) => rows.reduce((s, r) => s + (r[key] || 0), 0);
const ProjectList = ({ items }) => items.length ? items.map((p) => (
  <Link key={p._id} to={`/projects/${p._id}`} className="card">
    <div className="row between"><h3>{p.title}</h3><span className="pill">{p.status.replace('_', ' ')}</span></div>
    <span className="muted">${p.budget}</span>
  </Link>)) : <p className="muted">Nothing here yet.</p>;

function Client() {
  const [s, setS] = useState([]); const [items, setItems] = useState([]);
  useEffect(() => { api('/reports/client-summary').then(setS); api('/projects/mine').then(setItems); }, []);
  const c = (st) => s.find((r) => r._id === st)?.count || 0;
  return (<>
    <div className="row"><Link to="/projects/new" className="btn btn-primary">+ Post a project</Link></div>
    <div className="grid"><Stat label="Open" value={c('open')} /><Stat label="In progress" value={c('in_progress')} /><Stat label="Completed" value={c('completed')} /><Stat label="Total budget" prefix="$" value={sum(s, 'totalBudget')} /></div>
    <h3 className="gap">My projects</h3><div className="grid"><ProjectList items={items} /></div>
  </>);
}

function Freelancer() {
  const [e, setE] = useState({ total: 0, months: [] }); const [props, setProps] = useState([]); const [items, setItems] = useState([]);
  useEffect(() => { api('/reports/my-earnings').then(setE); api('/proposals/mine').then(setProps); api('/projects/mine').then(setItems); }, []);
  const max = Math.max(1, ...e.months.map((m) => m.earned));
  return (<>
    <div className="row"><Link to="/projects" className="btn btn-primary">Find work</Link><Link to="/profile" className="btn btn-ghost">Edit profile</Link></div>
    <div className="grid"><Stat label="Total earned" prefix="$" value={e.total} /><Stat label="Proposals sent" value={props.length} /><Stat label="Active jobs" value={items.filter((i) => i.status === 'in_progress').length} /></div>
    {e.months.length > 0 && <><h3 className="gap">Earnings by month</h3>
      <div className="bars">{e.months.map((m) => <div key={`${m._id.y}-${m._id.m}`} className="bar" title={`$${m.earned}`} style={{ '--h': `${(m.earned / max) * 100}%` }}><span>{m._id.m}/{String(m._id.y).slice(2)}</span></div>)}</div></>}
    <h3 className="gap">My proposals</h3>
    <div className="grid">{props.map((p) => <Link key={p._id} to={`/projects/${p.project?._id}`} className="card"><div className="row between"><h3>{p.project?.title}</h3><span className="pill">{p.status}</span></div><span className="muted">Bid ${p.bidAmount}</span></Link>)}</div>
    <h3 className="gap">My jobs</h3><div className="grid"><ProjectList items={items} /></div>
  </>);
}

function Admin() {
  const [o, setO] = useState(null); const [users, setUsers] = useState([]);
  const load = () => { api('/reports/admin-overview').then(setO); api('/admin/users').then(setUsers); };
  useEffect(load, []);
  const toggle = async (u) => { await api(`/admin/users/${u._id}/block`, { method: 'PATCH', body: { blocked: !u.isBlocked } }); notify(u.isBlocked ? `${u.name} unblocked` : `${u.name} blocked`); load(); };
  if (!o) return <p className="muted">Loading…</p>;
  const n = (st) => o.byStatus.find((r) => r._id === st)?.count || 0;
  return (<>
    <div className="grid"><Stat label="Open projects" value={n('open')} /><Stat label="In progress" value={n('in_progress')} /><Stat label="Completed" value={n('completed')} /><Stat label="Users" value={sum(o.users, 'count')} /></div>
    <h3 className="gap">Top skills</h3><div className="tags">{o.topSkills.map((s) => <span key={s._id}>{s._id} · {s.count}</span>)}</div>
    <h3 className="gap">Users</h3>
    {users.map((u) => <div className="card row between" key={u._id}><span><b>{u.name}</b> <span className="muted">{u.email} · {u.role}</span></span>
      <button className="btn btn-ghost" onClick={() => toggle(u)}>{u.isBlocked ? 'Unblock' : 'Block'}</button></div>)}
  </>);
}

export default function Dashboard() {
  const { user } = useAuth();
  const View = { client: Client, freelancer: Freelancer, admin: Admin }[user.role];
  return (<section className="container"><p className="eyebrow">{user.role}</p><h2>Hello, {user.name}</h2><View /></section>);
}
