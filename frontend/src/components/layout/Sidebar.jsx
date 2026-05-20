import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Megaphone,
  Users,
  UserCircle,
  FileText,
  Sparkles,
  Settings,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Badge } from '@/components/ui/badge';
import { btnIcon, sidebarNav } from '@/utils/buttonClasses';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['owner', 'member'] },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone, roles: ['owner', 'member'] },
  { to: '/clients', label: 'Clients', icon: Users, roles: ['owner'] },
  { to: '/team', label: 'Team', icon: UserCircle, roles: ['owner'] },
  { to: '/invoices', label: 'Invoices', icon: FileText, roles: ['owner'] },
  { to: '/ai', label: 'AI Assistant', icon: Sparkles, roles: ['owner', 'member'] },
];

const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <aside
      className="flex h-full w-[240px] shrink-0 flex-col"
      style={{
        background: 'var(--bg-sidebar)',
        borderRight: '0.5px solid var(--border)',
      }}
    >
      <div className="flex items-center gap-2.5 px-4 py-5">
        <div
          className="h-2.5 w-2.5 rounded-full"
          style={{
            background: 'var(--primary)',
            boxShadow: '0 0 6px var(--primary)',
          }}
        />
        <span
          className="text-sm font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Pitchly
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 px-3">
        {navItems
          .filter((item) => !item.roles || item.roles.includes(user?.role))
          .map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04, duration: 0.25 }}
              >
                <NavLink to={item.to} className={sidebarNav}>
                  <Icon size={16} />
                  {item.label}
                </NavLink>
              </motion.div>
            );
          })}

        <div className="my-2 h-px" style={{ background: 'var(--border)' }} />

        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: navItems.length * 0.04, duration: 0.25 }}
        >
          <NavLink to="/settings" className={sidebarNav}>
            <Settings size={16} />
            Settings
          </NavLink>
        </motion.div>
      </nav>

      <div
        className="flex flex-col gap-3 border-t p-4"
        style={{ borderColor: 'var(--border)' }}
      >
        <button
          type="button"
          onClick={toggleTheme}
          className={btnIcon}
          title={themeLabel}
          aria-label={themeLabel}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
            style={{
              background: 'var(--primary-subtle)',
              color: 'var(--primary)',
            }}
          >
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p
              className="truncate text-sm font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              {user?.name}
            </p>
            <Badge
              variant="outline"
              className="mt-0.5 text-[10px] capitalize"
              style={{
                borderColor: 'var(--primary-subtle-border)',
                color: 'var(--primary)',
              }}
            >
              {user?.role}
            </Badge>
          </div>
          <button
            type="button"
            onClick={logout}
            className={btnIcon}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
