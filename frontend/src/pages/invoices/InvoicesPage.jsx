import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import InvoiceRow from '@/components/invoices/InvoiceRow';
import InvoiceFormModal from '@/components/invoices/InvoiceFormModal';
import { getInvoices } from '@/services/invoiceService';
import { INVOICE_TABS } from '@/utils/invoiceStyles';
import EmptyState from '@/components/ui/EmptyState';
import { InvoiceListSkeleton } from '@/components/ui/PageSkeletons';

const emptyMessages = {
  all: 'No invoices yet — create your first invoice',
  draft: 'No draft invoices',
  sent: 'No sent invoices',
  paid: 'No paid invoices',
  overdue: 'No overdue invoices',
};

const formatMoney = (n) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n || 0);

const InvoicesPage = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getInvoices();
      setInvoices(res.data.invoices || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load invoices');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const stats = useMemo(() => {
    const billed = invoices.reduce((s, i) => s + (i.total || 0), 0);
    const collected = invoices
      .filter((i) => i.status === 'paid')
      .reduce((s, i) => s + (i.total || 0), 0);
    const outstanding = invoices
      .filter((i) => i.status === 'sent' || i.status === 'overdue')
      .reduce((s, i) => s + (i.total || 0), 0);
    return { billed, collected, outstanding };
  }, [invoices]);

  const filtered = useMemo(() => {
    if (tab === 'all') return invoices;
    return invoices.filter((i) => i.status === tab);
  }, [invoices, tab]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Invoices
        </h1>
        {isOwner && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
          >
            <Plus size={16} />
            New Invoice
          </button>
        )}
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Billed" value={formatMoney(stats.billed)} />
        <StatCard label="Collected" value={formatMoney(stats.collected)} valueColor="var(--success)" />
        <StatCard
          label="Outstanding"
          value={formatMoney(stats.outstanding)}
          valueColor="var(--danger)"
        />
      </div>

      <div className="mb-6 flex gap-6 border-b" style={{ borderColor: 'var(--border)' }}>
        {INVOICE_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className="pb-3 text-sm capitalize transition-colors"
            style={{
              color: tab === t.key ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: tab === t.key ? '2px solid var(--primary)' : '2px solid transparent',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <InvoiceListSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No invoices found"
          description={emptyMessages[tab]}
          actionLabel={isOwner && tab === 'all' ? 'New Invoice' : undefined}
          onAction={isOwner && tab === 'all' ? () => setModalOpen(true) : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((invoice) => (
            <InvoiceRow key={invoice._id} invoice={invoice} />
          ))}
        </div>
      )}

      <InvoiceFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => fetchInvoices()}
      />
    </motion.div>
  );
};

const StatCard = ({ label, value, valueColor = 'var(--text-primary)' }) => (
  <div
    className="rounded-2xl border p-5"
    style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
  >
    <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-label)' }}>
      {label}
    </p>
    <p className="mt-2 text-2xl font-semibold" style={{ color: valueColor }}>
      {value}
    </p>
  </div>
);

export default InvoicesPage;
