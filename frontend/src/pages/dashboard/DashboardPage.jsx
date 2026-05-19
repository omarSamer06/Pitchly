import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';

const stats = [
  { label: 'Campaigns', value: 0 },
  { label: 'Clients', value: 0 },
  { label: 'Team', value: 0 },
  { label: 'Invoices', value: 0 },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const agencyName = user?.agency?.name || 'Your agency';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-8">
        <h2
          className="text-2xl font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Welcome back, {user?.name}
        </h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          {agencyName}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl p-5"
            style={{
              background: 'var(--bg-subtle)',
              border: '0.5px solid var(--border)',
              boxShadow: 'var(--stat-shadow)',
            }}
          >
            <p
              className="text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              {stat.label}
            </p>
            <p
              className="mt-2 text-3xl font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default DashboardPage;
