import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [agencyName, setAgencyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register(agencyName, ownerName, email, password);
      toast.success('Workspace created!');
      navigate('/dashboard');
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Registration failed';
      toast.error(message);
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
          <h1
            className="text-xl font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Pitchly
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-label)' }}>
            Create your agency workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label
              htmlFor="agencyName"
              className="mb-1 block text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              Agency Name
            </Label>
            <Input
              id="agencyName"
              type="text"
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              required
              className="rounded-lg focus-visible:ring-[3px]"
              style={inputStyle}
            />
          </div>

          <div>
            <Label
              htmlFor="ownerName"
              className="mb-1 block text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              Your Name
            </Label>
            <Input
              id="ownerName"
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              required
              className="rounded-lg focus-visible:ring-[3px]"
              style={inputStyle}
            />
          </div>

          <div>
            <Label
              htmlFor="email"
              className="mb-1 block text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              Email
            </Label>
            <Input
              id="email"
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
              htmlFor="password"
              className="mb-1 block text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              Password
            </Label>
            <Input
              id="password"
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
              'Create workspace'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)' }}>
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
