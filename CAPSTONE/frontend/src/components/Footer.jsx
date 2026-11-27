import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="logo">Gig<span>hub</span></Link>
          <p className="muted">
            A focused freelance marketplace for clients, freelancers, and admins — from project posting and proposals to verified reviews and earnings analytics.
          </p>
          <div className="footer-badges">
            <span>Client</span>
            <span>Freelancer</span>
            <span>Admin</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Marketplace</h4>
          <Link to="/projects">{user ? 'Browse Projects' : 'Projects (Sign in)'}</Link>
          <Link to="/freelancers">Top Talent</Link>
          {user?.role === 'client' && <Link to="/projects/new">Post a Project</Link>}
          {user && <Link to="/dashboard">Dashboard</Link>}
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          {user ? (
            <>
              <Link to="/dashboard">My Workspace</Link>
              {user.role === 'freelancer' && <Link to="/profile">Edit Profile</Link>}
            </>
          ) : (
            <>
              <Link to="/login">Sign In</Link>
              <Link to="/register">Create Account</Link>
            </>
          )}
        </div>

        <div className="footer-col">
          <h4>Platform</h4>
          <span className="muted">Budget &amp; Deadlines</span>
          <span className="muted">1 Proposal Per Project</span>
          <span className="muted">Verified Reviews</span>
          <span className="muted">Aggregation Reports</span>
        </div>
      </div>

      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} GigHub. Built for modern freelance teams.</span>
        <span className="muted">MERN Stack &middot; Role-Based Access</span>
      </div>
    </footer>
  );
}
