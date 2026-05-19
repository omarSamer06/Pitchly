import { useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/campaigns': 'Campaigns',
  '/clients': 'Clients',
  '/team': 'Team',
  '/invoices': 'Invoices',
  '/ai-assistant': 'AI Assistant',
  '/settings': 'Settings',
};

const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const Header = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const title = pageTitles[pathname] || 'Dashboard';

  return (
    <header
      className="flex h-14 shrink-0 items-center justify-between px-6"
      style={{
        background: 'var(--bg-sidebar)',
        borderBottom: '0.5px solid var(--border)',
      }}
    >
      <h1
        className="text-[15px] font-medium"
        style={{ color: 'var(--text-primary)' }}
      >
        {title}
      </h1>

      <div className="flex items-center gap-2">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium"
          style={{
            background: 'var(--primary-subtle)',
            color: 'var(--primary)',
          }}
        >
          {getInitials(user?.name)}
        </div>
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {user?.name}
        </span>
      </div>
    </header>
  );
};

export default Header;
