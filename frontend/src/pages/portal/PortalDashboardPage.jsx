import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import PortalCampaignCard from '@/components/portal/PortalCampaignCard';
import { getPortalCampaigns, getPortalInvoices } from '@/services/portalService';
import { CampaignListSkeleton } from '@/components/ui/PageSkeletons';

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

const PortalDashboardPage = () => {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [unpaidCount, setUnpaidCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const companyName = user?.clientProfile?.company || user?.clientProfile?.name || 'there';

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [campaignsRes, invoicesRes] = await Promise.all([
        getPortalCampaigns(),
        getPortalInvoices(),
      ]);
      setCampaigns(campaignsRes.data.campaigns || []);
      setUnpaidCount(
        (invoicesRes.data.invoices || []).filter((i) =>
          ['sent', 'overdue'].includes(i.status)
        ).length
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const pendingReview = campaigns.reduce((sum, c) => sum + (c.inReviewCount || 0), 0);

  if (isLoading) {
    return (
      <motion.div {...fadeIn}>
        <CampaignListSkeleton />
      </motion.div>
    );
  }

  return (
    <motion.div {...fadeIn}>
      <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
        Welcome back, {companyName}
      </h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Campaigns" value={campaigns.length} />
        <StatCard label="Pending Your Review" value={pendingReview} valueColor="var(--warning)" />
        <StatCard label="Unpaid Invoices" value={unpaidCount} valueColor="var(--danger)" />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
          Your campaigns
        </h2>
        <Link to="/portal/invoices" className="text-sm" style={{ color: 'var(--primary)' }}>
          View invoices
        </Link>
      </div>

      <motion.div
        className="mt-4 grid gap-4 md:grid-cols-2"
        initial="hidden"
        animate="visible"
        variants={{
          visible: { transition: { staggerChildren: 0.06 } },
        }}
      >
        {campaigns.map((campaign) => (
          <motion.div
            key={campaign._id}
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0 },
            }}
          >
            <PortalCampaignCard campaign={campaign} />
          </motion.div>
        ))}
      </motion.div>

      {campaigns.length === 0 && (
        <p className="mt-6 text-sm" style={{ color: 'var(--text-label)' }}>
          No campaigns assigned to your account yet.
        </p>
      )}
    </motion.div>
  );
};

const StatCard = ({ label, value, valueColor = 'var(--text-primary)' }) => (
  <div
    className="rounded-2xl border p-5"
    style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
  >
    <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
      {label}
    </p>
    <p className="mt-2 text-3xl font-semibold" style={{ color: valueColor }}>
      {value}
    </p>
  </div>
);

export default PortalDashboardPage;
