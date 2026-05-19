import { useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createDeliverable } from '@/services/campaignService';

const inputStyle = {
  background: 'var(--bg-subtle)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const TYPES = ['copy', 'design', 'video', 'social', 'email', 'other'];

const DeliverableFormModal = ({ open, onOpenChange, campaignId, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'copy', dueDate: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        title: form.title,
        type: form.type,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
      };
      const res = await createDeliverable(campaignId, payload);
      toast.success(res.message);
      onSuccess?.(res.data.deliverable);
      setForm({ title: '', type: 'copy', dueDate: '' });
      onOpenChange(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create deliverable');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--text-primary)' }}>Add Deliverable</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Title
            </Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="rounded-lg"
              style={inputStyle}
            />
          </div>
          <div>
            <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Type
            </Label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={inputStyle}
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Due Date
            </Label>
            <Input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="rounded-lg"
              style={inputStyle}
            />
          </div>
          <DialogFooter className="gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-lg border px-4 py-2 text-sm"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--bg-subtle)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
            >
              {isLoading ? 'Creating...' : 'Create'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DeliverableFormModal;
