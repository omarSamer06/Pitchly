import api from '@/api/axios';

export const getCampaigns = async () => {
  const { data } = await api.get('/campaigns');
  return data;
};

export const getCampaign = async (id) => {
  const { data } = await api.get(`/campaigns/${id}`);
  return data;
};

export const createCampaign = async (payload) => {
  const { data } = await api.post('/campaigns', payload);
  return data;
};

export const updateCampaign = async (id, payload) => {
  const { data } = await api.put(`/campaigns/${id}`, payload);
  return data;
};

export const deleteCampaign = async (id) => {
  const { data } = await api.delete(`/campaigns/${id}`);
  return data;
};

export const getDeliverables = async (campaignId) => {
  const { data } = await api.get(`/campaigns/${campaignId}/deliverables`);
  return data;
};

export const createDeliverable = async (campaignId, payload) => {
  const { data } = await api.post(`/campaigns/${campaignId}/deliverables`, payload);
  return data;
};

export const updateDeliverable = async (campaignId, deliverableId, payload) => {
  const { data } = await api.put(
    `/campaigns/${campaignId}/deliverables/${deliverableId}`,
    payload
  );
  return data;
};

export const deleteDeliverable = async (campaignId, deliverableId) => {
  const { data } = await api.delete(
    `/campaigns/${campaignId}/deliverables/${deliverableId}`
  );
  return data;
};

export const addDeliverableComment = async (campaignId, deliverableId, text) => {
  const { data } = await api.post(
    `/campaigns/${campaignId}/deliverables/${deliverableId}/comment`,
    { text }
  );
  return data;
};

export const uploadDeliverableFile = async (campaignId, deliverableId, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post(
    `/campaigns/${campaignId}/deliverables/${deliverableId}/upload`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return data;
};
