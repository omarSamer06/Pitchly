import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronDown, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/badge';
import DeliverableBoard from '@/components/campaigns/DeliverableBoard';
import DeliverableFormModal from '@/components/campaigns/DeliverableFormModal';
import DeliverableModal from '@/components/campaigns/DeliverableModal';
import { getInitials } from '@/utils/getInitials';
import { DetailPageSkeleton } from '@/components/ui/PageSkeletons';
import {
  deadlineRiskLabels,
  deadlineRiskStyles,
  statusStyles,
} from '@/utils/campaignStyles';
import { getCampaign, getDeliverables } from '@/services/campaignService';

const cardStyle = {
  background: 'var(--bg-surface)',
  border: '0.5px solid var(--border)',
  borderRadius: '1rem',
  boxShadow: 'var(--card-shadow)',
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const CampaignDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const canEditDeliverables = isOwner || user?.role === 'member';

  const [campaign, setCampaign] = useState(null);
  const [deliverables, setDeliverables] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [briefOpen, setBriefOpen] = useState(false);
  const [deliverableModalOpen, setDeliverableModalOpen] = useState(false);
  const [addDeliverableOpen, setAddDeliverableOpen] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [campaignRes, deliverablesRes] = await Promise.all([
        getCampaign(id),
        getDeliverables(id),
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
    load();
  }, [load]);

  const handleDeliverableUpdate = (updated) => {
    setDeliverables((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
    if (selectedDeliverable?._id === updated._id) setSelectedDeliverable(updated);
  };

  const handleDeliverableDelete = (deliverableId) => {
    setDeliverables((prev) => prev.filter((d) => d._id !== deliverableId));
    setSelectedDeliverable(null);
  };

  const handleDeliverableCreated = (created) => {
    setDeliverables((prev) => [created, ...prev]);
  };

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <DetailPageSkeleton />
      </motion.div>
    );
  }

  if (!campaign) {
    return (
      <Link to="/campaigns" style={{ color: 'var(--primary)' }}>
        Back to campaigns
      </Link>
    );
  }

  const members = campaign.assignedMembers || [];
  const visible = members.slice(0, 3);
  const extra = members.length - 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Link
        to="/campaigns"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium"
        style={{ color: 'var(--primary)' }}
      >
        <ArrowLeft size={16} />
        Back to campaigns
      </Link>

      <div className="mb-8 p-6" style={cardStyle}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {campaign.title}
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              {campaign.client?.name} · {formatDate(campaign.startDate)} – {formatDate(campaign.endDate)}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="outline" className="capitalize" style={statusStyles[campaign.status]}>
                {campaign.status}
              </Badge>
              <Badge variant="outline" style={deadlineRiskStyles[campaign.deadlineRisk]}>
                {deadlineRiskLabels[campaign.deadlineRisk]}
              </Badge>
            </div>
          </div>
          {canEditDeliverables && (
            <button
              type="button"
              onClick={() => setAddDeliverableOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
            >
              <Plus size={16} />
              Add Deliverable
            </button>
          )}
        </div>

        {visible.length > 0 && (
          <div className="mt-4 flex items-center">
            {visible.map((member, i) => (
              <div
                key={member._id}
                className="flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold"
                style={{
                  background: 'var(--primary-subtle)',
                  color: 'var(--primary)',
                  borderColor: 'var(--bg-surface)',
                  marginLeft: i > 0 ? -10 : 0,
                }}
                title={member.name}
              >
                {getInitials(member.name)}
              </div>
            ))}
            {extra > 0 && (
              <span className="ml-2 text-xs" style={{ color: 'var(--text-label)' }}>
                +{extra} more
              </span>
            )}
          </div>
        )}

        {campaign.brief && (
          <div className="mt-6 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={() => setBriefOpen((o) => !o)}
              className="flex w-full items-center justify-between text-sm font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              Brief
              <ChevronDown
                size={16}
                style={{
                  color: 'var(--text-label)',
                  transform: briefOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}
              />
            </button>
            <AnimatePresence>
              {briefOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <p className="pt-3 text-sm whitespace-pre-wrap" style={{ color: 'var(--text-muted)' }}>
                    {campaign.brief}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <DeliverableBoard
        campaignId={id}
        deliverables={deliverables}
        onUpdate={handleDeliverableUpdate}
        onSelect={(d) => {
          setSelectedDeliverable(d);
          setDeliverableModalOpen(true);
        }}
      />

      <DeliverableFormModal
        open={addDeliverableOpen}
        onOpenChange={setAddDeliverableOpen}
        campaignId={id}
        onSuccess={handleDeliverableCreated}
      />

      <DeliverableModal
        open={deliverableModalOpen}
        onOpenChange={setDeliverableModalOpen}
        campaignId={id}
        deliverable={selectedDeliverable}
        isOwner={isOwner}
        onUpdate={handleDeliverableUpdate}
        onDelete={handleDeliverableDelete}
      />
    </motion.div>
  );
};

export default CampaignDetailPage;
