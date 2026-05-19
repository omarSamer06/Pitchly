import Campaign from '../models/Campaign.model.js';

export const getClientProfileId = (user) => {
  if (!user?.clientProfile) return null;
  return String(user.clientProfile._id ?? user.clientProfile);
};

// Portal users only see campaigns tied to their client record
export const findCampaignForClient = async (campaignId, user) => {
  const clientId = getClientProfileId(user);
  if (!clientId) return null;

  return Campaign.findOne({ _id: campaignId, client: clientId });
};
