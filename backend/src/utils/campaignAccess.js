import Campaign from '../models/Campaign.model.js';
import { getAgencyId } from './agency.js';

export const belongsToAgency = (campaign, agencyId) =>
  String(campaign.agency?._id ?? campaign.agency) === String(agencyId);

// Members only see campaigns they are assigned to; owners see all agency campaigns
export const canAccessCampaign = (campaign, user) => {
  const agencyId = getAgencyId(user);
  if (!belongsToAgency(campaign, agencyId)) return false;
  if (user.role === 'owner') return true;
  return campaign.assignedMembers?.some(
    (id) => String(id?._id ?? id) === String(user._id)
  );
};

export const findCampaignForUser = async (campaignId, user) => {
  const agencyId = getAgencyId(user);
  const query = { _id: campaignId, agency: agencyId };

  if (user.role === 'member') {
    query.assignedMembers = user._id;
  }

  return Campaign.findOne(query);
};
