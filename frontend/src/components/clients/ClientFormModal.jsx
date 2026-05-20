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
import { createClient, updateClient } from '@/services/clientService';
import LoadingButton from '@/components/ui/LoadingButton';

const inputStyle = {
  background: 'var(--bg-subtle)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const ClientFormModal = ({ open, onOpenChange, client, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    notes: '',
  });

  useEffect(() => {
    if (client) {
      setForm({
        name: client.name || '',
        email: client.email || '',
        company: client.company || '',
        phone: client.phone || '',
        notes: client.notes || '',
      });
    } else {
      setForm({ name: '', email: '', company: '', phone: '', notes: '' });
    }
  }, [client, open]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (client) {
        const res = await updateClient(client._id, form);
        toast.success(res.message || 'Client updated');
        onSuccess?.(res.data.client);
      } else {
        const res = await createClient(form);
        toast.success(res.message || 'Client created');
        onSuccess?.(res.data.client);
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const fields = [
    { id: 'client-name', label: 'Client Name', key: 'name', required: true },
    { id: 'client-email', label: 'Email', key: 'email', type: 'email', required: true },
    { id: 'client-company', label: 'Company', key: 'company' },
    { id: 'client-phone', label: 'Phone', key: 'phone' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--text-primary)' }}>
            {client ? 'Edit Client' : 'Add Client'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(({ id, label, key, type, required }) => (
            <div key={id}>
              <Label
                htmlFor={id}
                className="mb-1 block text-xs uppercase tracking-wide"
                style={{ color: 'var(--text-label)' }}
              >
                {label}
              </Label>
              <Input
                id={id}
                type={type || 'text'}
                value={form[key]}
                onChange={handleChange(key)}
                required={required}
                className="rounded-lg"
                style={inputStyle}
              />
            </div>
          ))}

          <div>
            <Label
              htmlFor="client-notes"
              className="mb-1 block text-xs uppercase tracking-wide"
              style={{ color: 'var(--text-label)' }}
            >
              Notes
            </Label>
            <textarea
              id="client-notes"
              value={form.notes}
              onChange={handleChange('notes')}
              rows={3}
              className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none focus-visible:ring-[3px]"
              style={inputStyle}
            />
          </div>

          <DialogFooter className="gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-lg border px-4 py-2 text-sm transition-colors"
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
              Save
            </LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ClientFormModal;
