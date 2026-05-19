import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import CommentThread from '@/components/campaigns/CommentThread';
import {
  addDeliverableComment,
  deleteDeliverable,
  updateDeliverable,
  uploadDeliverableFile,
} from '@/services/campaignService';
import { DELIVERABLE_COLUMNS, typeStyles } from '@/utils/campaignStyles';

const DeliverableModal = ({
  open,
  onOpenChange,
  campaignId,
  deliverable,
  isOwner,
  onUpdate,
  onDelete,
}) => {
  const fileInputRef = useRef(null);
  const [item, setItem] = useState(deliverable);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    if (deliverable) setItem(deliverable);
  }, [deliverable]);

  if (!item) return null;

  const handleStatusChange = async (e) => {
    const status = e.target.value;
    try {
      const res = await updateDeliverable(campaignId, item._id, { status });
      setItem(res.data.deliverable);
      onUpdate?.(res.data.deliverable);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const res = await uploadDeliverableFile(campaignId, item._id, file);
      setItem(res.data.deliverable);
      onUpdate?.(res.data.deliverable);
      toast.success('File uploaded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleComment = async (text) => {
    setIsSubmittingComment(true);
    try {
      const res = await addDeliverableComment(campaignId, item._id, text);
      setItem(res.data.deliverable);
      onUpdate?.(res.data.deliverable);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this deliverable?')) return;
    try {
      await deleteDeliverable(campaignId, item._id);
      toast.success('Deliverable deleted');
      onDelete?.(item._id);
      onOpenChange(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const selectStyle = {
    background: 'var(--bg-subtle)',
    borderColor: 'var(--border)',
    color: 'var(--text-primary)',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <DialogHeader>
          <div className="flex items-start justify-between gap-4 pr-8">
            <div>
              <DialogTitle style={{ color: 'var(--text-primary)' }}>{item.title}</DialogTitle>
              <Badge
                variant="outline"
                className="mt-2 text-[10px] capitalize"
                style={typeStyles[item.type] || typeStyles.other}
              >
                {item.type}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Status
            </label>
            <select
              value={item.status}
              onChange={handleStatusChange}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={selectStyle}
            >
              {DELIVERABLE_COLUMNS.map((col) => (
                <option key={col.key} value={col.key}>
                  {col.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-2 text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              File
            </p>
            {item.fileUrl ? (
              <a
                href={item.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm underline"
                style={{ color: 'var(--primary)' }}
              >
                Download file
              </a>
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No file attached
              </p>
            )}
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="mt-2 rounded-lg border px-3 py-1.5 text-sm disabled:opacity-70"
              style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
            >
              {isUploading ? 'Uploading...' : item.fileUrl ? 'Replace file' : 'Upload file'}
            </button>
          </div>

          <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <CommentThread
              comments={item.comments || []}
              onAddComment={handleComment}
              isSubmitting={isSubmittingComment}
            />
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={handleDelete}
              className="text-sm font-medium"
              style={{ color: 'var(--danger)' }}
            >
              Delete deliverable
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeliverableModal;
