export const invoiceStatusStyles = {
  draft: {
    borderColor: 'var(--border)',
    color: 'var(--text-muted)',
    background: 'var(--bg-subtle)',
  },
  sent: {
    borderColor: 'var(--warning-border)',
    color: 'var(--warning)',
    background: 'var(--warning-bg)',
  },
  paid: {
    borderColor: 'var(--success-border)',
    color: 'var(--success)',
    background: 'var(--success-bg)',
  },
  overdue: {
    borderColor: 'var(--danger-border)',
    color: 'var(--danger)',
    background: 'var(--danger-bg)',
  },
};

export const invoiceTypeStyles = {
  project: {
    borderColor: 'var(--primary-subtle-border)',
    color: 'var(--primary)',
    background: 'var(--primary-subtle)',
  },
  retainer: {
    borderColor: 'var(--type-email-border)',
    color: 'var(--type-email-color)',
    background: 'var(--type-email-bg)',
  },
  milestone: {
    borderColor: 'var(--type-design-border)',
    color: 'var(--type-design-color)',
    background: 'var(--type-design-bg)',
  },
};

export const INVOICE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'draft', label: 'Draft' },
  { key: 'sent', label: 'Sent' },
  { key: 'paid', label: 'Paid' },
  { key: 'overdue', label: 'Overdue' },
];
