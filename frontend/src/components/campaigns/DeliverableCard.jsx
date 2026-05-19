import { Paperclip } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getInitials } from '@/utils/getInitials';
import { typeStyles } from '@/utils/campaignStyles';

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : null;

const DeliverableCard = ({ deliverable, onClick }) => {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('deliverableId', deliverable._id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={onClick}
      className="cursor-grab rounded-xl border p-4 active:cursor-grabbing"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
    >
      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        {deliverable.title}
      </p>
      <Badge
        variant="outline"
        className="mt-2 text-[10px] capitalize"
        style={typeStyles[deliverable.type] || typeStyles.other}
      >
        {deliverable.type}
      </Badge>
      {deliverable.assignedTo && (
        <div className="mt-3 flex items-center gap-2">
          <div
            className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold"
            style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}
          >
            {getInitials(deliverable.assignedTo.name)}
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {deliverable.assignedTo.name}
          </span>
        </div>
      )}
      <div className="mt-2 flex items-center justify-between">
        {deliverable.dueDate && (
          <span className="text-xs" style={{ color: 'var(--text-label)' }}>
            Due {formatDate(deliverable.dueDate)}
          </span>
        )}
        {deliverable.fileUrl && <Paperclip size={14} style={{ color: 'var(--primary)' }} />}
      </div>
    </div>
  );
};

export default DeliverableCard;
