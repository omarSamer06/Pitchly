import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { toast } from 'sonner';
import { getPortalInvoices } from '@/services/portalService';

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

const PortalInvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getPortalInvoices();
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

  return (
    <motion.div {...fadeIn}>
      <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
        Invoices
      </h1>

      {isLoading && (
        <p className="mt-6 text-sm" style={{ color: 'var(--text-muted)' }}>
          Loading invoices...
        </p>
      )}

      {!isLoading && invoices.length === 0 && (
        <div className="mt-16 flex flex-col items-center text-center">
          <FileText size={40} style={{ color: 'var(--text-label)' }} />
          <p className="mt-4 text-sm" style={{ color: 'var(--text-label)' }}>
            No invoices yet
          </p>
        </div>
      )}

      {!isLoading && invoices.length > 0 && (
        <div className="mt-6 space-y-3">
          {invoices.map((invoice) => (
            <div
              key={invoice._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-5"
              style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
            >
              <div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {invoice.title || 'Invoice'}
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {invoice.amount != null ? `$${invoice.amount}` : '—'}
                </p>
              </div>
              <button
                type="button"
                disabled
                className="rounded-lg px-4 py-2 text-sm font-medium opacity-60"
                style={{
                  background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
                  color: '#fff',
                }}
              >
                Pay
              </button>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default PortalInvoicesPage;
