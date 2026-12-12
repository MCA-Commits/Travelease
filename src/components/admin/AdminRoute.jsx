import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { AdminLoadingState } from './AdminUI';
import '../../pages/admin/AdminPages.css';

export default function AdminRoute({ children }) {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="container" style={{ padding: '5rem 0' }}>
        <AdminLoadingState label="Verifying administrator session..." />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          notice: 'Administrator sign-in is required to access the Admin Portal.',
        }}
      />
    );
  }

  if (currentUser.role !== 'admin') {
    return (
      <div className="container" style={{ padding: '5rem 0', maxWidth: 620 }}>
        <div className="admin-panel" style={{ textAlign: 'center', padding: '2.75rem 2rem' }}>
          <div
            className="admin-kpi-icon"
            style={{ width: 56, height: 56, margin: '0 auto 1rem', borderRadius: 16 }}
          >
            <ShieldAlert size={28} />
          </div>
          <span className="admin-page-eyebrow">403 · Access Restricted</span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.65rem' }}>
            Administrator Access Required
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.65rem', fontSize: '0.95rem' }}>
            You are currently signed in as <strong>{currentUser.email}</strong> ({currentUser.role}).
            Only authorized administrators can open the TravelEase Admin &amp; Customer Management portal.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn-outline">
              Back to Home
            </Link>
            <Link to="/login" className="btn-crimson" state={{ from: location.pathname }}>
              Sign In as Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
