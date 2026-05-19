import Campaign from '../models/Campaign.model.js';
import Deliverable from '../models/Deliverable.model.js';
import Invoice from '../models/Invoice.model.js';
import { computeDeadlineRisk, getDeliverableStats } from '../utils/deadlineRisk.js';
import { findCampaignForClient, getClientProfileId } from '../utils/portalAccess.js';

const deliverablePopulate = [{ path: 'comments.user', select: 'name email role' }];

const enrichPortalCampaign = async (campaign) => {
  const deliverables = await Deliverable.find({ campaign: campaign._id }).select('status');
  const stats = getDeliverableStats(deliverables);
  const inReviewCount = deliverables.filter((d) => d.status === 'in_review').length;
  const obj = campaign.toObject ? campaign.toObject() : { ...campaign };

  return {
    ...obj,
    deadlineRisk: computeDeadlineRisk(campaign, deliverables),
    deliverableStats: stats,
    deliverableCount: stats.total,
    inReviewCount,
  };
};

// Clients never see internal agency comments unless explicitly flagged
const filterCommentsForPortal = (comments = []) =>
  comments.filter((comment) => comment.fromClient || comment.visibleToClient);

const sanitizeDeliverableForPortal = (deliverable) => {
  const obj = deliverable.toObject ? deliverable.toObject() : { ...deliverable };
  obj.comments = filterCommentsForPortal(obj.comments || []);
  return obj;
};

const requireClientProfile = (req, res) => {
  const clientId = getClientProfileId(req.user);
  if (!clientId) {
    res.status(403).json({
      success: false,
      message: 'Client profile is not linked to this account',
      data: null,
    });
    return null;
  }
  return clientId;
};

export const getPortalCampaigns = async (req, res) => {
  try {
    const clientId = requireClientProfile(req, res);
    if (!clientId) return;

    const campaigns = await Campaign.find({ client: clientId })
      .select('title status startDate endDate')
      .sort({ createdAt: -1 });

    const enriched = await Promise.all(campaigns.map((c) => enrichPortalCampaign(c)));

    return res.status(200).json({
      success: true,
      message: 'Portal campaigns retrieved successfully',
      data: { campaigns: enriched },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve portal campaigns',
      data: null,
    });
  }
};

export const getPortalCampaign = async (req, res) => {
  try {
    const clientId = requireClientProfile(req, res);
    if (!clientId) return;

    const campaign = await findCampaignForClient(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const populated = await Campaign.findById(campaign._id).populate('client', 'name company');
    const enriched = await enrichPortalCampaign(populated);

    return res.status(200).json({
      success: true,
      message: 'Portal campaign retrieved successfully',
      data: { campaign: enriched },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve portal campaign',
      data: null,
    });
  }
};

export const getPortalDeliverables = async (req, res) => {
  try {
    const clientId = requireClientProfile(req, res);
    if (!clientId) return;

    const campaign = await findCampaignForClient(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const deliverables = await Deliverable.find({ campaign: campaign._id })
      .populate(deliverablePopulate)
      .sort({ createdAt: -1 });

    const sanitized = deliverables.map(sanitizeDeliverableForPortal);

    return res.status(200).json({
      success: true,
      message: 'Portal deliverables retrieved successfully',
      data: { deliverables: sanitized },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve portal deliverables',
      data: null,
    });
  }
};

export const reviewDeliverable = async (req, res) => {
  try {
    const clientId = requireClientProfile(req, res);
    if (!clientId) return;

    const campaign = await findCampaignForClient(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const { status } = req.body;
    const allowedTargets = ['approved', 'changes_requested'];

    if (!allowedTargets.includes(status)) {
      return res.status(403).json({
        success: false,
        message: 'Clients can only approve or request changes on deliverables in review',
        data: null,
      });
    }

    const deliverable = await Deliverable.findOne({
      _id: req.params.dId,
      campaign: campaign._id,
    });

    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
        data: null,
      });
    }

    if (deliverable.status !== 'in_review') {
      return res.status(403).json({
        success: false,
        message: 'Only deliverables in review can be approved or sent back for changes',
        data: null,
      });
    }

    deliverable.status = status;
    await deliverable.save();

    const populated = await Deliverable.findById(deliverable._id).populate(deliverablePopulate);
    const sanitized = sanitizeDeliverableForPortal(populated);

    return res.status(200).json({
      success: true,
      message: 'Deliverable reviewed successfully',
      data: { deliverable: sanitized },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to review deliverable',
      data: null,
    });
  }
};

export const addPortalComment = async (req, res) => {
  try {
    const clientId = requireClientProfile(req, res);
    if (!clientId) return;

    const campaign = await findCampaignForClient(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment text is required',
        data: null,
      });
    }

    const deliverable = await Deliverable.findOne({
      _id: req.params.dId,
      campaign: campaign._id,
    });

    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
        data: null,
      });
    }

    deliverable.comments.push({
      user: req.user._id,
      text: text.trim(),
      fromClient: true,
      visibleToClient: true,
      createdAt: new Date(),
    });

    await deliverable.save();

    const populated = await Deliverable.findById(deliverable._id).populate(deliverablePopulate);
    const sanitized = sanitizeDeliverableForPortal(populated);

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: { deliverable: sanitized },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to add comment',
      data: null,
    });
  }
};

export const getPortalInvoices = async (req, res) => {
  try {
    const clientId = requireClientProfile(req, res);
    if (!clientId) return;

    const now = new Date();
    await Invoice.updateMany(
      { client: clientId, status: 'sent', dueDate: { $lt: now } },
      { status: 'overdue' }
    );

    const invoices = await Invoice.find({ client: clientId })
      .populate('campaign', 'title')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Portal invoices retrieved successfully',
      data: { invoices },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve portal invoices',
      data: null,
    });
  }
};
