import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { invoiceStatusStyles, invoiceTypeStyles } from '@/utils/invoiceStyles';

const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const formatMoney = (amount) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount || 0);

const InvoiceRow = ({ invoice }) => (
  <Link
    to={`/invoices/${invoice._id}`}
    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition-all duration-200"
    style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = 'var(--primary-subtle-border)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = 'var(--border)';
    }}
  >
    <div className="min-w-0 flex-1">
      <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
        {invoice.invoiceNumber}
      </p>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        {invoice.client?.name}
      </p>
    </div>

    <div className="flex flex-col items-start gap-1 sm:items-center">
      <Badge
        variant="outline"
        className="text-[10px] capitalize"
        style={invoiceTypeStyles[invoice.type]}
      >
        {invoice.type}
      </Badge>
      <span className="text-xs" style={{ color: 'var(--text-label)' }}>
        {invoice.campaign?.title || 'No campaign'}
      </span>
    </div>

    <div className="flex flex-col items-end gap-1">
      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
        {formatMoney(invoice.total)}
      </span>
      <Badge
        variant="outline"
        className="text-[10px] capitalize"
        style={invoiceStatusStyles[invoice.status]}
      >
        {invoice.status}
      </Badge>
      <span className="text-xs" style={{ color: 'var(--text-label)' }}>
        Due {formatDate(invoice.dueDate)}
      </span>
    </div>
  </Link>
);

export default InvoiceRow;
