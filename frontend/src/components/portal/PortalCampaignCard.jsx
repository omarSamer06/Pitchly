import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  deadlineRiskLabels,
  deadlineRiskStyles,
  statusStyles,
} from '@/utils/campaignStyles';

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const PortalCampaignCard = ({ campaign }) => {
  const { total = 0, approved = 0 } = campaign.deliverableStats || {};
  const progress = total > 0 ? (approved / total) * 100 : 0;
  const inReview = campaign.inReviewCount || 0;

  return (
    <Link
      to={`/portal/campaigns/${campaign._id}`}
      className="block rounded-2xl border p-5 transition-all duration-200"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--primary-subtle-border)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
      }}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>
          {campaign.title}
        </h3>
        <div className="flex flex-wrap gap-1.5">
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

      <p className="flex items-center gap-1 text-sm" style={{ color: 'var(--text-muted)' }}>
        <Calendar size={14} />
        {formatDate(campaign.startDate)} – {formatDate(campaign.endDate)}
      </p>

      {inReview > 0 && (
        <Badge
          variant="outline"
          className="mt-3 text-[10px]"
          style={{
            borderColor: 'var(--warning-border)',
            color: 'var(--warning)',
            background: 'var(--warning-bg)',
          }}
        >
          {inReview} pending review
        </Badge>
      )}

      <p className="mt-4 text-xs" style={{ color: 'var(--text-label)' }}>
        {approved} of {total} deliverables approved
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, var(--primary), var(--primary-hover))',
          }}
        />
      </div>
    </Link>
  );
};

export default PortalCampaignCard;
