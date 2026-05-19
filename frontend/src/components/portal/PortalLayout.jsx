import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const PortalLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const companyName = user?.clientProfile?.company || user?.clientProfile?.name || 'Client';

  const handleLogout = () => {
    logout();
    navigate('/portal/login');
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <header
        className="flex h-14 items-center justify-between border-b px-6"
        style={{
          background: 'var(--bg-sidebar)',
          borderColor: 'var(--border)',
          borderBottomWidth: '0.5px',
        }}
      >
        <Link to="/portal/dashboard" className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{
              background: 'var(--primary)',
              boxShadow: '0 0 6px var(--primary)',
            }}
          />
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            Pitchly
          </span>
        </Link>

        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {companyName}
        </span>

        <div className="flex items-center gap-3">
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide"
            style={{
              background: 'var(--bg-subtle)',
              color: 'var(--text-muted)',
              border: '0.5px solid var(--border)',
            }}
          >
            Client Portal
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border px-3 py-1.5 text-sm transition-opacity hover:opacity-90"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
              background: 'var(--bg-subtle)',
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default PortalLayout;
