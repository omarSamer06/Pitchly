import { useState } from 'react';
import { Copy } from 'lucide-react';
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
import { inviteTeamMember } from '@/services/teamService';
import LoadingButton from '@/components/ui/LoadingButton';

const inputStyle = {
  background: 'var(--bg-subtle)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const InviteMemberModal = ({ open, onOpenChange, onSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tempPassword, setTempPassword] = useState(null);

  const resetForm = () => {
    setName('');
    setEmail('');
    setTempPassword(null);
  };

  const handleOpenChange = (value) => {
    if (!value) resetForm();
    onOpenChange(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await inviteTeamMember({ name, email });
      setTempPassword(res.data.tempPassword);
      toast.success(res.message || 'Member invited');
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to invite member');
    } finally {
      setIsLoading(false);
    }
  };

  const copyPassword = async () => {
    await navigator.clipboard.writeText(tempPassword);
    toast.success('Password copied');
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--text-primary)' }}>Invite Member</DialogTitle>
        </DialogHeader>

        {tempPassword ? (
          <div className="space-y-4">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Share this temporary password with the new member. It will not be shown again.
            </p>
            <div className="flex items-center gap-2">
              <code
                className="flex-1 rounded-lg border px-3 py-2 font-mono text-sm"
                style={{
                  background: 'var(--bg-base)',
                  borderColor: 'var(--border)',
                  color: 'var(--primary)',
                }}
              >
                {tempPassword}
              </code>
              <button
                type="button"
                onClick={copyPassword}
                className="rounded-lg border p-2 transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--text-label)' }}
                title="Copy password"
              >
                <Copy size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="w-full rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{
                background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
              }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label
                htmlFor="member-name"
                className="mb-1 block text-xs uppercase tracking-wide"
                style={{ color: 'var(--text-label)' }}
              >
                Full Name
              </Label>
              <Input
                id="member-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="rounded-lg"
                style={inputStyle}
              />
            </div>
            <div>
              <Label
                htmlFor="member-email"
                className="mb-1 block text-xs uppercase tracking-wide"
                style={{ color: 'var(--text-label)' }}
              >
                Email
              </Label>
              <Input
                id="member-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-lg"
                style={inputStyle}
              />
            </div>
            <p className="text-xs" style={{ color: 'var(--text-label)' }}>
              A temporary password will be shown once after creation
            </p>
            <DialogFooter className="gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="rounded-lg border px-4 py-2 text-sm"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-subtle)',
                }}
              >
                Cancel
              </button>
              <LoadingButton
                type="submit"
                isLoading={isLoading}
                className="rounded-lg px-4 py-2 text-sm font-medium text-white"
                style={{
                  background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
                }}
              >
                Invite
              </LoadingButton>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default InviteMemberModal;