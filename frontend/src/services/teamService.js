import api from '@/api/axios';

export const getTeamMembers = async () => {
  const { data } = await api.get('/team');
  return data;
};

export const inviteTeamMember = async (payload) => {
  const { data } = await api.post('/team', payload);
  return data;
};

export const updateTeamMember = async (id, payload) => {
  const { data } = await api.put(`/team/${id}`, payload);
  return data;
};

export const removeTeamMember = async (id) => {
  const { data } = await api.delete(`/team/${id}`);
  return data;
};
