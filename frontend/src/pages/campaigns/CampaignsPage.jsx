import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Megaphone, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import CampaignCard from '@/components/campaigns/CampaignCard';
import CampaignFormModal from '@/components/campaigns/CampaignFormModal';
import { getCampaigns } from '@/services/campaignService';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'at_risk', label: 'At Risk' },
  { key: 'completed', label: 'Completed' },
];

const emptyMessages = {
  all: 'Create your first campaign to get started',
  active: 'No active campaigns right now',
  at_risk: 'No campaigns at risk — great work',
  completed: 'No completed campaigns yet',
};

const CampaignsPage = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const [campaigns, setCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchCampaigns = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getCampaigns();
      setCampaigns(res.data.campaigns || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load campaigns');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const filtered = useMemo(() => {
    if (tab === 'all') return campaigns;
    if (tab === 'active') return campaigns.filter((c) => c.status === 'active');
    if (tab === 'at_risk') return campaigns.filter((c) => c.deadlineRisk === 'at_risk');
    if (tab === 'completed') return campaigns.filter((c) => c.status === 'completed');
    return campaigns;
  }, [campaigns, tab]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Campaigns
        </h1>
        {isOwner && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
          >
            <Plus size={16} />
            New Campaign
          </button>
        )}
      </div>

      <div className="mb-6 flex gap-6 border-b" style={{ borderColor: 'var(--border)' }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className="pb-3 text-sm font-medium transition-colors"
            style={{
              color: tab === t.key ? 'var(--primary)' : 'var(--text-label)',
              borderBottom: tab === t.key ? '2px solid var(--primary)' : '2px solid transparent',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Loading campaigns...
        </p>
      ) : filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl border py-16 text-center"
          style={{
            background: 'var(--bg-surface)',
            borderColor: 'var(--border)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Megaphone size={40} style={{ color: 'var(--text-label)' }} />
          <p className="mt-4 font-medium" style={{ color: 'var(--text-primary)' }}>
            No campaigns found
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {emptyMessages[tab]}
          </p>
          {isOwner && tab === 'all' && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
            >
              <Plus size={16} />
              New Campaign
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((campaign, index) => (
            <motion.div
              key={campaign._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <CampaignCard campaign={campaign} />
            </motion.div>
          ))}
        </div>
      )}

      <CampaignFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => fetchCampaigns()}
      />
    </motion.div>
  );
};

export default CampaignsPage;
