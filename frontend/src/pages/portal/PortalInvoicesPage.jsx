import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { getPortalInvoices, initiatePortalPayment } from '@/services/portalService';
import { invoiceStatusStyles } from '@/utils/invoiceStyles';

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const formatMoney = (n) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n || 0);

const PortalInvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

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

  const handlePay = async (invoiceId) => {
    setPayingId(invoiceId);
    try {
      const res = await initiatePortalPayment(invoiceId);
      const url = res.data.stripePaymentUrl;
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        toast.error('Payment link is not available');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start payment');
    } finally {
      setPayingId(null);
    }
  };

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
                {invoice.invoiceNumber}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {formatMoney(invoice.total)} · Due {formatDate(invoice.dueDate)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="text-[10px] capitalize"
                style={invoiceStatusStyles[invoice.status]}
              >
                {invoice.status}
              </Badge>
              {invoice.status === 'paid' ? (
                <span className="text-xs" style={{ color: 'var(--success)' }}>
                  Paid {formatDate(invoice.paidAt)}
                </span>
              ) : ['sent', 'overdue'].includes(invoice.status) ? (
                <button
                  type="button"
                  disabled={payingId === invoice._id}
                  onClick={() => handlePay(invoice._id)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
                  style={{
                    background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
                  }}
                >
                  Pay Now
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      )}
    </motion.div>
  );
};

export default PortalInvoicesPage;
