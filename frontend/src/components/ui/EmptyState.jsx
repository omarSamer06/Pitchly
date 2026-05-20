const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div
    className="flex flex-col items-center justify-center rounded-2xl border py-16 text-center"
    style={{
      background: 'var(--bg-surface)',
      borderColor: 'var(--border)',
      boxShadow: 'var(--card-shadow)',
    }}
  >
    {Icon && <Icon size={40} style={{ color: 'var(--text-label)' }} />}
    <p className="mt-4 font-medium" style={{ color: 'var(--text-primary)' }}>
      {title}
    </p>
    <p className="mt-1 max-w-sm text-sm" style={{ color: 'var(--text-muted)' }}>
      {description}
    </p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
        style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
