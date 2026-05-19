import Agency from '../models/Agency.model.js';
import Campaign from '../models/Campaign.model.js';
import Client from '../models/Client.model.js';
import Deliverable from '../models/Deliverable.model.js';
import Invoice from '../models/Invoice.model.js';
import { getAgencyId } from '../utils/agency.js';
import { computeDeadlineRisk } from '../utils/deadlineRisk.js';

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const monthKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const dayKey = (date) => startOfDay(date).toISOString().slice(0, 10);

const buildRevenueBuckets = (period) => {
  const now = new Date();
  const buckets = [];

  if (period === 'week') {
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      buckets.push({
        key: dayKey(d),
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        start: startOfDay(d),
        end: new Date(startOfDay(d).getTime() + 86400000),
      });
    }
    return buckets;
  }

  if (period === 'year') {
    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      buckets.push({
        key: monthKey(d),
        label: d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' }),
        start: d,
        end,
      });
    }
    return buckets;
  }

  // Default: last 6 months
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    buckets.push({
      key: monthKey(d),
      label: d.toLocaleDateString(undefined, { month: 'short' }),
      start: d,
      end,
    });
  }

  return buckets;
};

export const getDashboardStats = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);

    const [
      totalCampaigns,
      activeCampaigns,
      totalClients,
      agency,
      paidInvoices,
      openInvoices,
      campaigns,
      pendingDeliverables,
    ] = await Promise.all([
      Campaign.countDocuments({ agency: agencyId }),
      Campaign.countDocuments({ agency: agencyId, status: 'active' }),
      Client.countDocuments({ agency: agencyId }),
      Agency.findById(agencyId),
      Invoice.find({ agency: agencyId, status: 'paid' }).select('total'),
      Invoice.find({ agency: agencyId, status: { $in: ['sent', 'overdue'] } }).select('total'),
      Campaign.find({ agency: agencyId }).select('status startDate endDate'),
      Deliverable.countDocuments({
        agency: agencyId,
        status: { $in: ['draft', 'in_review'] },
      }),
    ]);

    const totalRevenue = paidInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
    const outstandingRevenue = openInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);

    let atRiskCampaigns = 0;
    await Promise.all(
      campaigns.map(async (campaign) => {
        const deliverables = await Deliverable.find({ campaign: campaign._id }).select('status');
        const risk = computeDeadlineRisk(campaign, deliverables);
        if (risk === 'at_risk' || risk === 'overdue') {
          atRiskCampaigns += 1;
        }
      })
    );

    const totalTeamMembers = agency?.members?.length || 0;

    return res.status(200).json({
      success: true,
      message: 'Dashboard stats retrieved successfully',
      data: {
        stats: {
          totalCampaigns,
          activeCampaigns,
          totalClients,
          totalTeamMembers,
          totalRevenue: Math.round(totalRevenue * 100) / 100,
          outstandingRevenue: Math.round(outstandingRevenue * 100) / 100,
          atRiskCampaigns,
          pendingDeliverables,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve dashboard stats',
      data: null,
    });
  }
};

export const getRevenueChart = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const period = ['week', 'month', 'year'].includes(req.query.period)
      ? req.query.period
      : 'month';

    const buckets = buildRevenueBuckets(period);
    const rangeStart = buckets[0].start;

    const paidInvoices = await Invoice.find({
      agency: agencyId,
      status: 'paid',
      paidAt: { $gte: rangeStart },
    }).select('total paidAt');

    const chart = buckets.map((bucket) => {
      const revenue = paidInvoices
        .filter((inv) => {
          const paid = new Date(inv.paidAt);
          return paid >= bucket.start && paid < bucket.end;
        })
        .reduce((sum, inv) => sum + (inv.total || 0), 0);

      return {
        label: bucket.label,
        revenue: Math.round(revenue * 100) / 100,
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Revenue chart retrieved successfully',
      data: { chart, period },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve revenue chart',
      data: null,
    });
  }
};

const deliverableActivityType = (status) => {
  if (status === 'approved') return 'approved';
  if (status === 'changes_requested') return 'changes';
  return 'deliverable';
};

const deliverableActivityDescription = (deliverable, campaign) => {
  const title = deliverable.title || 'Deliverable';
  const campaignTitle = campaign?.title || 'campaign';
  if (deliverable.status === 'approved') {
    return `"${title}" approved on ${campaignTitle}`;
  }
  if (deliverable.status === 'changes_requested') {
    return `Changes requested on "${title}" (${campaignTitle})`;
  }
  if (deliverable.status === 'in_review') {
    return `"${title}" submitted for review (${campaignTitle})`;
  }
  return `"${title}" updated on ${campaignTitle}`;
};

export const getRecentActivity = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const events = [];

    const [deliverables, invoices, clients, campaigns] = await Promise.all([
      Deliverable.find({ agency: agencyId })
        .populate('assignedTo', 'name')
        .populate('campaign', 'title')
        .sort({ updatedAt: -1 })
        .limit(30),
      Invoice.find({ agency: agencyId, status: { $in: ['sent', 'paid'] } })
        .populate('client', 'name')
        .sort({ updatedAt: -1 })
        .limit(15),
      Client.find({ agency: agencyId }).sort({ createdAt: -1 }).limit(10),
      Campaign.find({ agency: agencyId })
        .populate('createdBy', 'name')
        .populate('client', 'name')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    deliverables.forEach((d) => {
      events.push({
        type: deliverableActivityType(d.status),
        description: deliverableActivityDescription(d, d.campaign),
        date: d.updatedAt,
        actorName: d.assignedTo?.name || 'Team',
      });
    });

    invoices.forEach((inv) => {
      events.push({
        type: 'invoice',
        description: `Invoice ${inv.invoiceNumber} ${inv.status === 'paid' ? 'paid' : 'sent'} to ${inv.client?.name || 'client'}`,
        date: inv.status === 'paid' && inv.paidAt ? inv.paidAt : inv.updatedAt,
        actorName: 'Billing',
      });
    });

    clients.forEach((client) => {
      events.push({
        type: 'client',
        description: `New client added: ${client.name}`,
        date: client.createdAt,
        actorName: 'Agency',
      });
    });

    campaigns.forEach((campaign) => {
      events.push({
        type: 'campaign',
        description: `Campaign created: ${campaign.title} for ${campaign.client?.name || 'client'}`,
        date: campaign.createdAt,
        actorName: campaign.createdBy?.name || 'Team',
      });
    });

  // Single timeline so owners see cross-team updates in one place
    const activity = events
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 15);

    return res.status(200).json({
      success: true,
      message: 'Recent activity retrieved successfully',
      data: { activity },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve recent activity',
      data: null,
    });
  }
};

export const getTeamWorkload = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);

    const agency = await Agency.findById(agencyId).populate({
      path: 'members.user',
      select: 'name isActive',
    });

    if (!agency) {
      return res.status(404).json({
        success: false,
        message: 'Agency not found',
        data: null,
      });
    }

    const workload = await Promise.all(
      agency.members
        .filter((m) => m.user && m.user.isActive !== false)
        .map(async (member) => {
          const assignedCount = await Deliverable.countDocuments({
            agency: agencyId,
            assignedTo: member.user._id,
            status: { $in: ['draft', 'in_review', 'changes_requested'] },
          });

          return {
            memberId: member.user._id,
            memberName: member.user.name,
            assignedCount,
          };
        })
    );

    workload.sort((a, b) => b.assignedCount - a.assignedCount);

    return res.status(200).json({
      success: true,
      message: 'Team workload retrieved successfully',
      data: { workload },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve team workload',
      data: null,
    });
  }
};
