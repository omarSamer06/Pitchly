import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import ClientCard from '@/components/clients/ClientCard';
import ClientFormModal from '@/components/clients/ClientFormModal';
import { getClients } from '@/services/clientService';

const cardStyle = {
  background: 'var(--bg-surface)',
  border: '0.5px solid var(--border)',
  boxShadow: 'var(--card-shadow)',
};

const ClientsPage = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchClients = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getClients();
      setClients(res.data.clients || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load clients');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q)
    );
  }, [clients, search]);

  const handleCreated = (client) => {
    setClients((prev) => [client, ...prev]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Clients
        </h1>
        {isOwner && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
            }}
          >
            <Plus size={16} />
            Add Client
          </button>
        )}
      </div>

      <div className="relative mb-6 max-w-md">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
          style={{ color: 'var(--text-label)' }}
        />
        <input
          type="search"
          placeholder="Search by name or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border py-2.5 pr-3 pl-9 text-sm outline-none"
          style={{
            background: 'var(--bg-subtle)',
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      {isLoading ? (
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Loading clients...
        </p>
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl py-16 text-center"
          style={cardStyle}
        >
          <Users size={40} style={{ color: 'var(--text-label)' }} />
          <p className="mt-4 font-medium" style={{ color: 'var(--text-primary)' }}>
            No clients yet
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {search ? 'No matches for your search' : 'Add your first client to get started'}
          </p>
          {isOwner && !search && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{
                background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
              }}
            >
              <Plus size={16} />
              Add Client
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((client, index) => (
            <motion.div
              key={client._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <ClientCard client={client} />
            </motion.div>
          ))}
        </div>
      )}

      <ClientFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={handleCreated}
      />
    </motion.div>
  );
};

export default ClientsPage;
