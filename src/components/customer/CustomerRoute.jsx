import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { AdminLoadingState } from '../admin/AdminUI';
import '../../pages/admin/AdminPages.css';

export default function CustomerRoute({ children }) {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="container" style={{ padding: '5rem 0' }}>
        <AdminLoadingState label="Verifying your TravelEase session..." />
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
          notice: 'Please sign in to access your TravelEase Customer Dashboard.',
        }}
      />
    );
  }

  return children;
}
