import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { notify } from '../components/Toast';

export default function NewProject() {
  const navigate = useNavigate();
  const [f, setF] = useState({ title: '', description: '', budget: '', skills: '', deadline: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const p = await api('/projects', { method: 'POST', body: { ...f, budget: +f.budget, skills: f.skills.split(',').map((s) => s.trim()).filter(Boolean) } });
      setF({ title: '', description: '', budget: '', skills: '', deadline: '' });
      notify('Project posted!');
      navigate(`/projects/${p._id}`);
    } catch (err) { setError(err.message); notify(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <section className="container narrow">
      <h2>Post a project</h2>
      <p className="muted">Clear scope gets better proposals.</p>
      <form onSubmit={submit} className="stack">
        <label>Title<input name="title" value={f.title} onChange={on} required /></label>
        <label>Description<textarea name="description" rows="5" value={f.description} onChange={on} required /></label>
        <label>Budget (USD)<input name="budget" type="number" min="1" value={f.budget} onChange={on} required /></label>
        <label>Skills (comma separated)<input name="skills" value={f.skills} onChange={on} placeholder="react, node" /></label>
        <label>Deadline<input name="deadline" type="date" value={f.deadline} onChange={on} required /></label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Posting…' : 'Post project'}</button>
      </form>
    </section>
  );
}
