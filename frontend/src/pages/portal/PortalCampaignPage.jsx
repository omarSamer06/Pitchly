import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import PortalDeliverableCard from '@/components/portal/PortalDeliverableCard';
import { getPortalCampaign, getPortalDeliverables } from '@/services/portalService';
import {
  deadlineRiskLabels,
  deadlineRiskStyles,
  statusStyles,
} from '@/utils/campaignStyles';
import { PortalCampaignSkeleton } from '@/components/ui/PageSkeletons';

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const SECTIONS = [
  { key: 'in_review', label: 'Pending Your Review', color: 'var(--warning)' },
  { key: 'approved', label: 'Approved', color: 'var(--success)' },
  { key: 'changes_requested', label: 'Changes Requested', color: 'var(--danger)' },
];

const PortalCampaignPage = () => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [deliverables, setDeliverables] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [campaignRes, deliverablesRes] = await Promise.all([
        getPortalCampaign(id),
        getPortalDeliverables(id),
      ]);
      setCampaign(campaignRes.data.campaign);
      setDeliverables(deliverablesRes.data.deliverables || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Campaign not found');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeliverableUpdate = (updated) => {
    setDeliverables((list) =>
      list.map((d) => (d._id === updated._id ? updated : d))
    );
  };

  if (isLoading) {
    return (
      <motion.div {...fadeIn}>
        <PortalCampaignSkeleton />
      </motion.div>
    );
  }

  if (!campaign) {
    return (
      <Link to="/portal/dashboard" className="text-sm" style={{ color: 'var(--primary)' }}>
        Back to dashboard
      </Link>
    );
  }

  return (
    <motion.div {...fadeIn}>
      <Link
        to="/portal/dashboard"
        className="mb-6 inline-flex items-center gap-1 text-sm"
        style={{ color: 'var(--primary)' }}
      >
        <ArrowLeft size={16} />
        Back to dashboard
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          {campaign.title}
        </h1>
        <div className="flex flex-wrap gap-2">
          <Badge
            variant="outline"
            className="text-[10px] capitalize"
            style={statusStyles[campaign.status]}
          >
            {campaign.status}
          </Badge>
          <Badge
            variant="outline"
            className="text-[10px]"
            style={deadlineRiskStyles[campaign.deadlineRisk]}
          >
            {deadlineRiskLabels[campaign.deadlineRisk]}
          </Badge>
        </div>
      </div>

      <p className="mt-2 flex items-center gap-1 text-sm" style={{ color: 'var(--text-muted)' }}>
        <Calendar size={14} />
        {formatDate(campaign.startDate)} – {formatDate(campaign.endDate)}
      </p>

      <div className="mt-10 space-y-10">
        {SECTIONS.map((section) => {
          const items = deliverables.filter((d) => d.status === section.key);
          if (items.length === 0) return null;

          return (
            <section key={section.key}>
              <p
                className="mb-4 text-xs font-medium uppercase tracking-wide"
                style={{ color: section.color }}
              >
                {section.label}
              </p>
              <div className="space-y-4">
                {items.map((item) => (
                  <PortalDeliverableCard
                    key={item._id}
                    deliverable={item}
                    campaignId={id}
                    onUpdate={handleDeliverableUpdate}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </motion.div>
  );
};

export default PortalCampaignPage;
