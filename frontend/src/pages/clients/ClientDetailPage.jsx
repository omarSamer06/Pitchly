import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, Mail, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { getInitials } from '@/utils/getInitials';
import { getClient, updateClient } from '@/services/clientService';
import { DetailPageSkeleton } from '@/components/ui/PageSkeletons';

const cardStyle = {
  background: 'var(--bg-surface)',
  border: '0.5px solid var(--border)',
  borderRadius: '1rem',
  boxShadow: 'var(--card-shadow)',
};

const ClientDetailPage = () => {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [isTogglingPortal, setIsTogglingPortal] = useState(false);

  const fetchClient = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getClient(id);
      setClient(res.data.client);
      setNotes(res.data.client.notes || '');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Client not found');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchClient();
  }, [fetchClient]);

  const saveNotes = async () => {
    setIsSavingNotes(true);
    try {
      const res = await updateClient(id, { notes });
      setClient(res.data.client);
      toast.success('Notes saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save notes');
    } finally {
      setIsSavingNotes(false);
    }
  };

  const togglePortal = async () => {
    if (!client) return;
    setIsTogglingPortal(true);
    try {
      const res = await updateClient(id, { portalAccess: !client.portalAccess });
      setClient(res.data.client);
      toast.success(res.data.client.portalAccess ? 'Portal enabled' : 'Portal disabled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update portal access');
    } finally {
      setIsTogglingPortal(false);
    }
  };

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <DetailPageSkeleton />
      </motion.div>
    );
  }

  if (!client) {
    return (
      <Link to="/clients" className="text-sm" style={{ color: 'var(--primary)' }}>
        Back to clients
      </Link>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Link
        to="/clients"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium"
        style={{ color: 'var(--primary)' }}
      >
        <ArrowLeft size={16} />
        Back to clients
      </Link>

      <div className="mb-8 flex flex-wrap items-start gap-4">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl text-lg font-semibold"
          style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
        >
          {getInitials(client.name)}
        </div>
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {client.name}
          </h1>
          {client.company && (
            <p className="mt-1 flex items-center gap-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              <Building2 size={14} />
              {client.company}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge
              variant="outline"
              style={
                client.portalAccess
                  ? {
                      borderColor: 'var(--success-border)',
                      color: 'var(--success)',
                      background: 'var(--success-bg)',
                    }
                  : {
                      borderColor: 'var(--border)',
                      color: 'var(--text-muted)',
                      background: 'var(--bg-subtle)',
                    }
              }
            >
              {client.portalAccess ? 'Portal enabled' : 'Portal off'}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="p-6" style={cardStyle}>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Contact
            </h2>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <Mail size={16} />
                {client.email}
              </p>
              {client.phone && (
                <p className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                  <Phone size={16} />
                  {client.phone}
                </p>
              )}
            </div>
          </div>

          <div className="p-6" style={cardStyle}>
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Notes
            </h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              className="mb-4 w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                background: 'var(--bg-subtle)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
              placeholder="Add notes about this client..."
            />
            <button
              type="button"
              onClick={saveNotes}
              disabled={isSavingNotes}
              className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
              style={{
                background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
              }}
            >
              {isSavingNotes ? 'Saving...' : 'Save notes'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6" style={cardStyle}>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Portal access
            </h2>
            <p className="mb-4 text-sm" style={{ color: 'var(--text-muted)' }}>
              Allow this client to sign in to the client portal.
            </p>
            <button
              type="button"
              onClick={togglePortal}
              disabled={isTogglingPortal}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-70"
              style={{
                borderColor: client.portalAccess ? 'var(--success-border)' : 'var(--border)',
                color: client.portalAccess ? 'var(--success)' : 'var(--text-muted)',
                background: client.portalAccess ? 'var(--success-bg)' : 'var(--bg-subtle)',
              }}
            >
              {isTogglingPortal
                ? 'Updating...'
                : client.portalAccess
                  ? 'Disable portal'
                  : 'Enable portal'}
            </button>
          </div>

          <div className="p-6" style={cardStyle}>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Activity
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Campaign and invoice activity will appear here in a future phase.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ClientDetailPage;
