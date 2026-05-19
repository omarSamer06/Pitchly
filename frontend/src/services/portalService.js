import api from '@/api/axios';

export const getPortalCampaigns = async () => {
  const { data } = await api.get('/portal/campaigns');
  return data;
};

export const getPortalCampaign = async (campaignId) => {
  const { data } = await api.get(`/portal/campaigns/${campaignId}`);
  return data;
};

export const getPortalDeliverables = async (campaignId) => {
  const { data } = await api.get(`/portal/campaigns/${campaignId}/deliverables`);
  return data;
};

export const reviewPortalDeliverable = async (campaignId, deliverableId, status) => {
  const { data } = await api.put(`/portal/campaigns/${campaignId}/deliverables/${deliverableId}`, {
    status,
  });
  return data;
};

export const addPortalComment = async (campaignId, deliverableId, text) => {
  const { data } = await api.post(
    `/portal/campaigns/${campaignId}/deliverables/${deliverableId}/comment`,
    { text }
  );
  return data;
};

export const getPortalInvoices = async () => {
  const { data } = await api.get('/portal/invoices');
  return data;
};

export const initiatePortalPayment = async (invoiceId) => {
  const { data } = await api.post(`/portal/invoices/${invoiceId}/pay`);
  return data;
};
