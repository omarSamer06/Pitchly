import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
import { getClients } from '@/services/clientService';
import { getCampaigns } from '@/services/campaignService';
import { createInvoice, updateInvoice } from '@/services/invoiceService';
import InvoiceFormFields from './InvoiceFormFields';

const inputStyle = {
  background: 'var(--bg-subtle)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

const emptyLineItem = () => ({ description: '', quantity: 1, unitPrice: 0 });
const emptyMilestone = () => ({ title: '', amount: 0, dueDate: '' });

const InvoiceFormModal = ({ open, onOpenChange, invoice, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [form, setForm] = useState({
    client: '',
    campaign: '',
    type: 'project',
    dueDate: '',
    tax: 0,
    notes: '',
    lineItems: [emptyLineItem()],
    milestones: [emptyMilestone()],
  });

  useEffect(() => {
    if (!open) return;
    const load = async () => {
      try {
        const [clientsRes, campaignsRes] = await Promise.all([getClients(), getCampaigns()]);
        setClients(clientsRes.data.clients || []);
        setCampaigns(campaignsRes.data.campaigns || []);
      } catch {
        toast.error('Failed to load form data');
      }
    };
    load();
  }, [open]);

  useEffect(() => {
    if (invoice) {
      setForm({
        client: invoice.client?._id || invoice.client || '',
        campaign: invoice.campaign?._id || invoice.campaign || '',
        type: invoice.type || 'project',
        dueDate: invoice.dueDate?.slice(0, 10) || '',
        tax: invoice.tax ?? 0,
        notes: invoice.notes || '',
        lineItems:
          invoice.lineItems?.length > 0
            ? invoice.lineItems.map((i) => ({
                description: i.description,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
              }))
            : [emptyLineItem()],
        milestones:
          invoice.milestones?.length > 0
            ? invoice.milestones.map((m) => ({
                title: m.title,
                amount: m.amount,
                dueDate: m.dueDate?.slice(0, 10) || '',
              }))
            : [emptyMilestone()],
      });
    } else {
      setForm({
        client: '',
        campaign: '',
        type: 'project',
        dueDate: '',
        tax: 0,
        notes: '',
        lineItems: [emptyLineItem()],
        milestones: [emptyMilestone()],
      });
    }
  }, [invoice, open]);

  const filteredCampaigns = useMemo(
    () => campaigns.filter((c) => String(c.client?._id || c.client) === String(form.client)),
    [campaigns, form.client]
  );

  const subtotal = useMemo(
    () =>
      form.lineItems.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
        0
      ),
    [form.lineItems]
  );

  const milestoneSubtotal = useMemo(
    () => form.milestones.reduce((sum, m) => sum + (Number(m.amount) || 0), 0),
    [form.milestones]
  );

  const effectiveSubtotal =
    form.type === 'milestone' && milestoneSubtotal > 0 ? milestoneSubtotal : subtotal;
  const total = effectiveSubtotal + (Number(form.tax) || 0);

  const updateLineItem = (index, field, value) => {
    setForm((prev) => {
      const lineItems = [...prev.lineItems];
      lineItems[index] = { ...lineItems[index], [field]: value };
      return { ...prev, lineItems };
    });
  };

  const updateMilestone = (index, field, value) => {
    setForm((prev) => {
      const milestones = [...prev.milestones];
      milestones[index] = { ...milestones[index], [field]: value };
      return { ...prev, milestones };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        client: form.client,
        campaign: form.campaign || undefined,
        type: form.type,
        dueDate: form.dueDate,
        tax: Number(form.tax) || 0,
        notes: form.notes,
        lineItems: form.lineItems.filter((i) => i.description?.trim()),
        milestones: form.type === 'milestone' ? form.milestones.filter((m) => m.title?.trim()) : [],
      };

      if (invoice) {
        const res = await updateInvoice(invoice._id, payload);
        toast.success(res.message || 'Invoice updated');
        onSuccess?.(res.data.invoice);
      } else {
        const res = await createInvoice(payload);
        toast.success(res.message || 'Invoice created');
        onSuccess?.(res.data.invoice);
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: 'var(--text-primary)' }}>
            {invoice ? 'Edit Invoice' : 'New Invoice'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <InvoiceFormFields
            form={form}
            setForm={setForm}
            clients={clients}
            filteredCampaigns={filteredCampaigns}
            effectiveSubtotal={effectiveSubtotal}
            total={total}
            updateLineItem={updateLineItem}
            updateMilestone={updateMilestone}
            isLoading={isLoading}
            onCancel={() => onOpenChange(false)}
            isEdit={Boolean(invoice)}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default InvoiceFormModal;
