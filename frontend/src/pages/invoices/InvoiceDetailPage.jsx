import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import InvoiceFormModal from '@/components/invoices/InvoiceFormModal';
import {
  createStripePaymentLink,
  deleteInvoice,
  getInvoice,
  markInvoicePaid,
  sendInvoice,
} from '@/services/invoiceService';
import { invoiceStatusStyles, invoiceTypeStyles } from '@/utils/invoiceStyles';
import { DetailPageSkeleton } from '@/components/ui/PageSkeletons';

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—';

const formatMoney = (n) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n || 0);

const InvoiceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActing, setIsActing] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const fetchInvoice = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getInvoice(id);
      setInvoice(res.data.invoice);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invoice not found');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchInvoice();
  }, [fetchInvoice]);

  const runAction = async (action, successMsg) => {
    setIsActing(true);
    try {
      const res = await action();
      setInvoice(res.data.invoice);
      toast.success(successMsg);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setIsActing(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this draft invoice?')) return;
    setIsActing(true);
    try {
      await deleteInvoice(id);
      toast.success('Invoice deleted');
      navigate('/invoices');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    } finally {
      setIsActing(false);
    }
  };

  if (isLoading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <DetailPageSkeleton />
      </motion.div>
    );
  }

  if (!invoice) {
    return (
      <Link to="/invoices" className="text-sm" style={{ color: 'var(--primary)' }}>
        Back to invoices
      </Link>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Link
        to="/invoices"
        className="mb-6 inline-flex items-center gap-1 text-sm"
        style={{ color: 'var(--primary)' }}
      >
        <ArrowLeft size={16} />
        Back to invoices
      </Link>


      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {invoice.invoiceNumber}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Due {formatDate(invoice.dueDate)}
            {invoice.paidAt && ` · Paid ${formatDate(invoice.paidAt)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="text-[10px] capitalize" style={invoiceStatusStyles[invoice.status]}>
            {invoice.status}
          </Badge>
          <Badge variant="outline" className="text-[10px] capitalize" style={invoiceTypeStyles[invoice.type]}>
            {invoice.type}
          </Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
          <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Client</p>
          <p className="mt-1 font-medium" style={{ color: 'var(--text-primary)' }}>{invoice.client?.name}</p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{invoice.client?.email}</p>
        </div>
        <div className="rounded-xl border p-4" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
          <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>Campaign</p>
          {invoice.campaign ? (
            <Link to={`/campaigns/${invoice.campaign._id}`} className="mt-1 inline-block text-sm" style={{ color: 'var(--primary)' }}>
              {invoice.campaign.title}
            </Link>
          ) : (
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>—</p>
          )}
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ color: 'var(--text-label)' }}>
              <th className="px-4 py-3 text-left font-medium">Description</th>
              <th className="px-4 py-3 text-right font-medium">Qty</th>
              <th className="px-4 py-3 text-right font-medium">Unit</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.lineItems || []).map((item, i) => (
              <tr key={i} style={{ color: 'var(--text-primary)', borderTop: '0.5px solid var(--border)' }}>
                <td className="px-4 py-3">{item.description}</td>
                <td className="px-4 py-3 text-right">{item.quantity}</td>
                <td className="px-4 py-3 text-right">{formatMoney(item.unitPrice)}</td>
                <td className="px-4 py-3 text-right">{formatMoney((item.quantity || 0) * (item.unitPrice || 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col items-end gap-1 text-sm">
        <p style={{ color: 'var(--text-muted)' }}>Subtotal: {formatMoney(invoice.subtotal)}</p>
        <p style={{ color: 'var(--text-muted)' }}>Tax: {formatMoney(invoice.tax)}</p>
        <p className="text-xl font-medium" style={{ color: 'var(--text-primary)' }}>Total: {formatMoney(invoice.total)}</p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {invoice.status === 'draft' && (
          <>
            <button type="button" disabled={isActing} onClick={() => runAction(() => sendInvoice(id), 'Invoice sent')} className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Send Invoice</button>
            <button type="button" onClick={() => setEditOpen(true)} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--bg-subtle)' }}>Edit</button>
            <button type="button" disabled={isActing} onClick={handleDelete} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>Delete</button>
          </>
        )}
        {['sent', 'overdue'].includes(invoice.status) && (
          <>
            <button type="button" disabled={isActing} onClick={() => runAction(() => createStripePaymentLink(id), 'Payment link created')} className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}>Create Payment Link</button>
            <button type="button" disabled={isActing} onClick={() => runAction(() => markInvoicePaid(id), 'Marked as paid')} className="rounded-lg border px-4 py-2 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)', background: 'var(--bg-subtle)' }}>Mark Paid</button>
          </>
        )}
        {invoice.status === 'paid' && (
          <Badge variant="outline" className="text-[10px]" style={invoiceStatusStyles.paid}>Paid {formatDate(invoice.paidAt)}</Badge>
        )}
      </div>

      <InvoiceFormModal open={editOpen} onOpenChange={setEditOpen} invoice={invoice} onSuccess={(updated) => { setInvoice(updated); setEditOpen(false); }} />

    </motion.div>
  );
};

export default InvoiceDetailPage;
