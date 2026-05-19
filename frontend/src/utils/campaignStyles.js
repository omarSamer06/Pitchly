export const deadlineRiskStyles = {
  on_track: {
    borderColor: 'var(--success-border)',
    color: 'var(--success)',
    background: 'var(--success-bg)',
  },
  at_risk: {
    borderColor: 'var(--warning-border)',
    color: 'var(--warning)',
    background: 'var(--warning-bg)',
  },
  overdue: {
    borderColor: 'var(--danger-border)',
    color: 'var(--danger)',
    background: 'var(--danger-bg)',
  },
};

export const deadlineRiskLabels = {
  on_track: 'On track',
  at_risk: 'At risk',
  overdue: 'Overdue',
};

export const statusStyles = {
  active: {
    borderColor: 'var(--success-border)',
    color: 'var(--success)',
    background: 'var(--success-bg)',
  },
  paused: {
    borderColor: 'var(--warning-border)',
    color: 'var(--warning)',
    background: 'var(--warning-bg)',
  },
  completed: {
    borderColor: 'var(--primary-subtle-border)',
    color: 'var(--primary)',
    background: 'var(--primary-subtle)',
  },
  cancelled: {
    borderColor: 'var(--danger-border)',
    color: 'var(--danger)',
    background: 'var(--danger-bg)',
  },
};

export const typeStyles = {
  copy: {
    borderColor: 'var(--type-copy-border)',
    color: 'var(--type-copy-color)',
    background: 'var(--type-copy-bg)',
  },
  design: {
    borderColor: 'var(--type-design-border)',
    color: 'var(--type-design-color)',
    background: 'var(--type-design-bg)',
  },
  video: {
    borderColor: 'var(--type-video-border)',
    color: 'var(--type-video-color)',
    background: 'var(--type-video-bg)',
  },
  social: {
    borderColor: 'var(--type-social-border)',
    color: 'var(--type-social-color)',
    background: 'var(--type-social-bg)',
  },
  email: {
    borderColor: 'var(--type-email-border)',
    color: 'var(--type-email-color)',
    background: 'var(--type-email-bg)',
  },
  other: {
    borderColor: 'var(--type-other-border)',
    color: 'var(--type-other-color)',
    background: 'var(--type-other-bg)',
  },
};

export const DELIVERABLE_COLUMNS = [
  { key: 'draft', label: 'Draft' },
  { key: 'in_review', label: 'In Review' },
  { key: 'changes_requested', label: 'Changes Requested' },
  { key: 'approved', label: 'Approved' },
];
