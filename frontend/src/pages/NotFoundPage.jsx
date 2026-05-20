import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';

const NotFoundPage = () => {
  const { user } = useAuth();
  const dashboardPath =
    user?.role === 'client' ? '/portal/dashboard' : '/dashboard';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="flex min-h-[60vh] flex-col items-center justify-center text-center"
    >
      <p className="text-8xl font-light" style={{ color: 'var(--text-label)' }}>
        404
      </p>
      <h1 className="mt-4 text-xl font-medium" style={{ color: 'var(--text-primary)' }}>
        Page not found
      </h1>
      <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
        The page you are looking for does not exist or was moved.
      </p>
      <Link
        to={dashboardPath}
        className="mt-8 inline-flex rounded-lg px-5 py-2.5 text-sm font-medium text-white"
        style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
      >
        Go to Dashboard
      </Link>
    </motion.div>
  );
};

export default NotFoundPage;
