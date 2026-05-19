import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const PortalLoginPage = () => {
  const navigate = useNavigate();
  const { login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const session = await login(email, password);
      if (session.user.role !== 'client') {
        logout();
        toast.error('This account is not a client portal user');
        return;
      }
      toast.success('Welcome back!');
      navigate('/portal/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    background: 'var(--bg-subtle)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)',
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center p-4"
      style={{ background: 'var(--bg-base)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-2xl p-8"
        style={{
          background: 'var(--bg-surface)',
          border: '0.5px solid var(--border)',
          borderTop: '2px solid var(--primary)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <div
            className="mb-3 h-2.5 w-2.5 rounded-full"
            style={{
              background: 'var(--primary)',
              boxShadow: '0 0 6px var(--primary)',
            }}
          />
          <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Pitchly
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-label)' }}>
            Client Portal — Sign in to review your projects
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label
              htmlFor="portal-email"
              className="mb-1 block text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              Email
            </Label>
            <Input
              id="portal-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-lg focus-visible:ring-[3px]"
              style={inputStyle}
            />
          </div>
          <div>
            <Label
              htmlFor="portal-password"
              className="mb-1 block text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              Password
            </Label>
            <Input
              id="portal-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="rounded-lg focus-visible:ring-[3px]"
              style={inputStyle}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center rounded-lg py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-70"
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
            }}
          >
            {isLoading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              'Sign in'
            )}
          </button>
        </form>
        <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Agency team?{' '}
          <Link to="/login" style={{ color: 'var(--primary)' }}>
            Agency login
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default PortalLoginPage;
