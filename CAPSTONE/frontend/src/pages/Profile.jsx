import { useEffect, useState } from 'react';
import { api } from '../api';
import { notify } from '../components/Toast';

export default function Profile() {
  const [f, setF] = useState({ name: '', headline: '', bio: '', skills: '', hourlyRate: 0 });
  const [msg, setMsg] = useState('');
  useEffect(() => {
    api('/auth/me').then(({ user: u }) => setF({ name: u.name, headline: u.headline || '', bio: u.bio || '', skills: (u.skills || []).join(', '), hourlyRate: u.hourlyRate || 0 }));
  }, []);
  const on = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      await api('/users/profile', { method: 'PUT', body: { ...f, hourlyRate: +f.hourlyRate, skills: f.skills.split(',').map((s) => s.trim()).filter(Boolean) } });
      setF({ name: '', headline: '', bio: '', skills: '', hourlyRate: '' });
      setMsg('Saved ✓');
      notify('Profile updated!');
    } catch (err) { setMsg(err.message); notify(err.message, 'error'); }
  };
  return (
    <section className="container narrow">
      <h2>Your profile</h2>
      <form onSubmit={save} className="stack">
        <label>Name<input name="name" value={f.name} onChange={on} required /></label>
        <label>Headline<input name="headline" value={f.headline} onChange={on} /></label>
        <label>Bio<textarea name="bio" rows="4" value={f.bio} onChange={on} /></label>
        <label>Skills (comma separated)<input name="skills" value={f.skills} onChange={on} /></label>
        <label>Hourly rate (USD)<input name="hourlyRate" type="number" min="0" value={f.hourlyRate} onChange={on} /></label>
        {msg && <p className={msg.includes('✓') ? 'okmsg' : 'error'}>{msg}</p>}
        <button className="btn btn-primary">Save profile</button>
      </form>
    </section>
  );
}
