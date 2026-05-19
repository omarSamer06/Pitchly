import Agency from '../models/Agency.model.js';
import Campaign from '../models/Campaign.model.js';
import Client from '../models/Client.model.js';
import Deliverable from '../models/Deliverable.model.js';
import Invoice from '../models/Invoice.model.js';
import { computeDeadlineRisk, getDeliverableStats } from './deadlineRisk.js';

const formatDate = (date) =>
  date ? new Date(date).toISOString().slice(0, 10) : 'n/a';

// Pulls live agency data so the assistant answers from real campaigns, not generic advice
export const buildAgencyContext = async (agencyId) => {
  const agency = await Agency.findById(agencyId).select('name industry');
  if (!agency) return 'Agency data unavailable.';

  const [campaigns, clients, invoices] = await Promise.all([
    Campaign.find({ agency: agencyId, status: 'active' })
      .populate('client', 'name company')
      .sort({ endDate: 1 })
      .limit(20),
    Client.find({ agency: agencyId }).select('name company email').sort({ name: 1 }).limit(30),
    Invoice.find({ agency: agencyId })
      .populate('client', 'name')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  const campaignLines = await Promise.all(
    campaigns.map(async (campaign) => {
      const deliverables = await Deliverable.find({ campaign: campaign._id }).select('status');
      const stats = getDeliverableStats(deliverables);
      const risk = computeDeadlineRisk(campaign, deliverables);
      const pending = deliverables.filter((d) => d.status === 'in_review').length;
      const changes = deliverables.filter((d) => d.status === 'changes_requested').length;

      return `- ${campaign.title} | client: ${campaign.client?.name || 'Unknown'} | ends ${formatDate(campaign.endDate)} | risk: ${risk} | deliverables: ${stats.total} total, ${stats.approved} approved, ${pending} in review, ${changes} changes requested`;
    })
  );

  const clientLines = clients.map(
    (c) => `- ${c.name}${c.company ? ` (${c.company})` : ''} | ${c.email}`
  );

  const invoiceLines = invoices.map(
    (inv) =>
      `- ${inv.invoiceNumber} | ${inv.client?.name || 'Client'} | $${inv.total} | status: ${inv.status} | due ${formatDate(inv.dueDate)}`
  );

  return [
    `Agency: ${agency.name}${agency.industry ? ` (${agency.industry})` : ''}`,
    '',
    'Active campaigns:',
    campaignLines.length ? campaignLines.join('\n') : '- None',
    '',
    'Clients:',
    clientLines.length ? clientLines.join('\n') : '- None',
    '',
    'Recent invoices:',
    invoiceLines.length ? invoiceLines.join('\n') : '- None',
  ].join('\n');
};
