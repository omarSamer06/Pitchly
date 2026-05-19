import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getInitials } from '@/utils/getInitials';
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

const CampaignCard = ({ campaign }) => {
  const { total = 0, approved = 0 } = campaign.deliverableStats || {};
  const progress = total > 0 ? (approved / total) * 100 : 0;
  const members = campaign.assignedMembers || [];
  const visible = members.slice(0, 3);
  const extra = members.length - 3;

  return (
    <Link
      to={`/campaigns/${campaign._id}`}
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

      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        {campaign.client?.name}
      </p>
      <p className="mt-1 flex items-center gap-1 text-sm" style={{ color: 'var(--text-muted)' }}>
        <Calendar size={14} />
        {formatDate(campaign.startDate)} – {formatDate(campaign.endDate)}
      </p>

      {visible.length > 0 && (
        <div className="mt-4 flex items-center">
          {visible.map((member, i) => (
            <div
              key={member._id}
              className="flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold"
              style={{
                background: 'var(--primary-subtle)',
                color: 'var(--primary)',
                borderColor: 'var(--bg-surface)',
                marginLeft: i > 0 ? -8 : 0,
                zIndex: visible.length - i,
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

export default CampaignCard;
