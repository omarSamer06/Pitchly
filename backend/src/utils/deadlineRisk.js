// Computed at read time — never stored, so risk reflects current deliverable state
export const computeDeadlineRisk = (campaign, deliverables = []) => {
  const now = new Date();
  const end = new Date(campaign.endDate);

  if (end < now && campaign.status !== 'completed') {
    return 'overdue';
  }

  const allApproved =
    deliverables.length === 0 ||
    deliverables.every((d) => d.status === 'approved');

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysUntilEnd = (end - now) / msPerDay;

  if (daysUntilEnd > 7 || allApproved) {
    return 'on_track';
  }

  if (daysUntilEnd <= 7 && !allApproved) {
    return 'at_risk';
  }

  return 'on_track';
};

export const getDeliverableStats = (deliverables = []) => {
  const total = deliverables.length;
  const approved = deliverables.filter((d) => d.status === 'approved').length;
  return { total, approved };
};
