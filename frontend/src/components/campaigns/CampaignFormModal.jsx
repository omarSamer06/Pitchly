import { useEffect, useState } from 'react';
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
import { createCampaign, updateCampaign } from '@/services/campaignService';
import { getClients } from '@/services/clientService';
import { getTeamMembers } from '@/services/teamService';
import LoadingButton from '@/components/ui/LoadingButton';

const inputStyle = {
  background: 'var(--bg-subtle)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const CampaignFormModal = ({ open, onOpenChange, campaign, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState({
    title: '',
    client: '',
    assignedMembers: [],
    startDate: '',
    endDate: '',
    brief: '',
  });

  useEffect(() => {
    if (!open) return;
    const load = async () => {
      try {
        const [clientsRes, teamRes] = await Promise.all([getClients(), getTeamMembers()]);
        setClients(clientsRes.data.clients || []);
        setMembers(teamRes.data.members || []);
      } catch {
        toast.error('Failed to load form data');
      }
    };
    load();
  }, [open]);

  useEffect(() => {
    if (campaign) {
      setForm({
        title: campaign.title || '',
        client: campaign.client?._id || campaign.client || '',
        assignedMembers: (campaign.assignedMembers || []).map((m) => m._id || m),
        startDate: campaign.startDate?.slice(0, 10) || '',
        endDate: campaign.endDate?.slice(0, 10) || '',
        brief: campaign.brief || '',
      });
    } else {
      setForm({
        title: '',
        client: '',
        assignedMembers: [],
        startDate: '',
        endDate: '',
        brief: '',
      });
    }
  }, [campaign, open]);

  const toggleMember = (userId) => {
    setForm((prev) => ({
      ...prev,
      assignedMembers: prev.assignedMembers.includes(userId)
        ? prev.assignedMembers.filter((id) => id !== userId)
        : [...prev.assignedMembers, userId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        ...form,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      };
      if (campaign) {
        const res = await updateCampaign(campaign._id, payload);
        toast.success(res.message);
        onSuccess?.(res.data.campaign);
      } else {
        const res = await createCampaign(payload);
        toast.success(res.message);
        onSuccess?.(res.data.campaign);
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save campaign');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-lg"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--text-primary)' }}>
            {campaign ? 'Edit Campaign' : 'New Campaign'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Title
            </Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="rounded-lg" style={inputStyle} />
          </div>

          <div>
            <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Client
            </Label>
            <select
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
              required
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={inputStyle}
            >
              <option value="">Select client</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label className="mb-2 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Assigned Members
            </Label>
            <div className="max-h-32 space-y-2 overflow-y-auto rounded-lg border p-3" style={{ borderColor: 'var(--border)' }}>
              {members.map((m) => (
                <label key={m.user._id} className="flex cursor-pointer items-center gap-2 text-sm" style={{ color: 'var(--text-primary)' }}>
                  <input
                    type="checkbox"
                    checked={form.assignedMembers.includes(m.user._id)}
                    onChange={() => toggleMember(m.user._id)}
                    className="accent-(--primary)"
                  />
                  {m.user.name}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
                Start Date
              </Label>
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required className="rounded-lg" style={inputStyle} />
            </div>
            <div>
              <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
                End Date
              </Label>
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required className="rounded-lg" style={inputStyle} />
            </div>
          </div>

          <div>
            <Label className="mb-1 block text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
              Brief
            </Label>
            <textarea
              value={form.brief}
              onChange={(e) => setForm({ ...form, brief: e.target.value })}
              rows={4}
              className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none"
              style={inputStyle}
            />
          </div>

          <DialogFooter className="gap-2 sm:justify-end">
            <button type="button" onClick={() => onOpenChange(false)} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--bg-subtle)' }}>
              Cancel
            </button>
            <LoadingButton
              type="submit"
              isLoading={isLoading}
              className="rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
            >
              Save
            </LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CampaignFormModal;