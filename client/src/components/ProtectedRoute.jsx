import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading, serverError, retry } = useAuth();

  if (loading) {
    return (
      <main className="page">
        <p className="muted">Checking session...</p>
      </main>
    );
  }

  if (serverError) {
    return (
      <main className="page">
        <div className="notice notice-error" role="alert">
          <p>{serverError}</p>
          <button type="button" className="btn" onClick={retry}>
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
