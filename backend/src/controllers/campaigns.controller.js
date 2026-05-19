import Client from '../models/Client.model.js';
import Campaign from '../models/Campaign.model.js';
import Deliverable from '../models/Deliverable.model.js';
import { getAgencyId } from '../utils/agency.js';
import { computeDeadlineRisk, getDeliverableStats } from '../utils/deadlineRisk.js';
import { findCampaignForUser } from '../utils/campaignAccess.js';
import { destroyCloudinaryFile } from '../utils/cloudinaryFiles.js';

const campaignPopulate = [
  { path: 'client', select: 'name email company' },
  { path: 'assignedMembers', select: 'name email' },
  { path: 'createdBy', select: 'name email' },
];

const enrichCampaign = async (campaign) => {
  const deliverables = await Deliverable.find({ campaign: campaign._id }).select(
    'status'
  );
  const stats = getDeliverableStats(deliverables);
  const obj = campaign.toObject ? campaign.toObject() : { ...campaign };
  return {
    ...obj,
    deadlineRisk: computeDeadlineRisk(campaign, deliverables),
    deliverableStats: stats,
  };
};

export const createCampaign = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const {
      title,
      description,
      client: clientId,
      assignedMembers,
      status,
      startDate,
      endDate,
      brief,
    } = req.body;

    if (!title || !clientId || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Title, client, start date, and end date are required',
        data: null,
      });
    }

    const client = await Client.findOne({ _id: clientId, agency: agencyId });
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found in your agency',
        data: null,
      });
    }

    const campaign = await Campaign.create({
      title,
      description,
      client: clientId,
      agency: agencyId,
      assignedMembers: assignedMembers || [],
      status: status || 'active',
      startDate,
      endDate,
      brief,
      createdBy: req.user._id,
    });

    const populated = await Campaign.findById(campaign._id).populate(campaignPopulate);
    const enriched = await enrichCampaign(populated);

    return res.status(201).json({
      success: true,
      message: 'Campaign created successfully',
      data: { campaign: enriched },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create campaign',
      data: null,
    });
  }
};

export const getCampaigns = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const query = { agency: agencyId };

    if (req.user.role === 'member') {
      query.assignedMembers = req.user._id;
    }

    const campaigns = await Campaign.find(query)
      .populate(campaignPopulate)
      .sort({ createdAt: -1 });

    const enriched = await Promise.all(campaigns.map((c) => enrichCampaign(c)));

    return res.status(200).json({
      success: true,
      message: 'Campaigns retrieved successfully',
      data: { campaigns: enriched },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve campaigns',
      data: null,
    });
  }
};

export const getCampaign = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const populated = await Campaign.findById(campaign._id).populate(campaignPopulate);
    const enriched = await enrichCampaign(populated);

    return res.status(200).json({
      success: true,
      message: 'Campaign retrieved successfully',
      data: { campaign: enriched },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve campaign',
      data: null,
    });
  }
};

export const updateCampaign = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      agency: agencyId,
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const {
      title,
      description,
      client: clientId,
      assignedMembers,
      status,
      startDate,
      endDate,
      brief,
    } = req.body;

    if (clientId) {
      const client = await Client.findOne({ _id: clientId, agency: agencyId });
      if (!client) {
        return res.status(404).json({
          success: false,
          message: 'Client not found in your agency',
          data: null,
        });
      }
      campaign.client = clientId;
    }

    if (title !== undefined) campaign.title = title;
    if (description !== undefined) campaign.description = description;
    if (assignedMembers !== undefined) campaign.assignedMembers = assignedMembers;
    if (status !== undefined) campaign.status = status;
    if (startDate !== undefined) campaign.startDate = startDate;
    if (endDate !== undefined) campaign.endDate = endDate;
    if (brief !== undefined) campaign.brief = brief;

    await campaign.save();

    const populated = await Campaign.findById(campaign._id).populate(campaignPopulate);
    const enriched = await enrichCampaign(populated);

    return res.status(200).json({
      success: true,
      message: 'Campaign updated successfully',
      data: { campaign: enriched },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update campaign',
      data: null,
    });
  }
};

export const deleteCampaign = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      agency: agencyId,
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const deliverables = await Deliverable.find({ campaign: campaign._id });

    for (const d of deliverables) {
      await destroyCloudinaryFile(d.filePublicId);
    }

    await Deliverable.deleteMany({ campaign: campaign._id });
    await campaign.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Campaign and deliverables deleted successfully',
      data: null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete campaign',
      data: null,
    });
  }
};
