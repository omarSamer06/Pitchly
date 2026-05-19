import { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import {
  addPortalComment,
  reviewPortalDeliverable,
} from '@/services/portalService';
import { typeStyles } from '@/utils/campaignStyles';
import PortalCommentThread from './PortalCommentThread';

const deliverableStatusStyles = {
  in_review: {
    borderColor: 'var(--warning-border)',
    color: 'var(--warning)',
    background: 'var(--warning-bg)',
  },
  approved: {
    borderColor: 'var(--success-border)',
    color: 'var(--success)',
    background: 'var(--success-bg)',
  },
  changes_requested: {
    borderColor: 'var(--danger-border)',
    color: 'var(--danger)',
    background: 'var(--danger-bg)',
  },
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : null;

const PortalDeliverableCard = ({ deliverable: initial, campaignId, onUpdate }) => {
  const [deliverable, setDeliverable] = useState(initial);
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleReview = async (status) => {
    setIsReviewing(true);
    const previous = deliverable;
    setDeliverable((d) => ({ ...d, status }));
    try {
      const res = await reviewPortalDeliverable(campaignId, deliverable._id, status);
      setDeliverable(res.data.deliverable);
      onUpdate?.(res.data.deliverable);
      toast.success(status === 'approved' ? 'Deliverable approved' : 'Changes requested');
    } catch (err) {
      setDeliverable(previous);
      toast.error(err.response?.data?.message || 'Failed to update deliverable');
    } finally {
      setIsReviewing(false);
    }
  };

  const handleComment = async (text) => {
    setIsSubmittingComment(true);
    try {
      const res = await addPortalComment(campaignId, deliverable._id, text);
      setDeliverable(res.data.deliverable);
      onUpdate?.(res.data.deliverable);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const statusStyle = deliverableStatusStyles[deliverable.status];

  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
          {deliverable.title}
        </p>
        <Badge
          variant="outline"
          className="text-[10px] capitalize"
          style={typeStyles[deliverable.type] || typeStyles.other}
        >
          {deliverable.type}
        </Badge>
      </div>

      {deliverable.dueDate && (
        <p className="mt-2 text-xs" style={{ color: 'var(--text-label)' }}>
          Due {formatDate(deliverable.dueDate)}
        </p>
      )}

      {deliverable.fileUrl && (
        <a
          href={deliverable.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-sm"
          style={{ color: 'var(--primary)' }}
        >
          <Download size={14} />
          Download file
        </a>
      )}

      {deliverable.status === 'in_review' && (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={isReviewing}
            onClick={() => handleReview('approved')}
            className="flex-1 rounded-lg py-2 text-sm font-medium text-white disabled:opacity-70"
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
            }}
          >
            Approve
          </button>
          <button
            type="button"
            disabled={isReviewing}
            onClick={() => handleReview('changes_requested')}
            className="flex-1 rounded-lg border py-2 text-sm font-medium disabled:opacity-70"
            style={{
              borderColor: 'var(--danger)',
              color: 'var(--danger)',
              background: 'transparent',
            }}
          >
            Request Changes
          </button>
        </div>
      )}

      {deliverable.status === 'approved' && statusStyle && (
        <Badge variant="outline" className="mt-4 text-[10px] capitalize" style={statusStyle}>
          Approved
        </Badge>
      )}

      {deliverable.status === 'changes_requested' && (
        <>
          <Badge variant="outline" className="mt-4 text-[10px] capitalize" style={statusStyle}>
            Changes requested
          </Badge>
          <div className="mt-4 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <PortalCommentThread
              comments={deliverable.comments || []}
              onAddComment={handleComment}
              isSubmitting={isSubmittingComment}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default PortalDeliverableCard;
