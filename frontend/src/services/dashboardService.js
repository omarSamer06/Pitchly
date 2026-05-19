import api from '@/api/axios';

export const getDashboardStats = async () => {
  const { data } = await api.get('/dashboard/stats');
  return data;
};

export const getRevenueChart = async (period = 'month') => {
  const { data } = await api.get('/dashboard/revenue', { params: { period } });
  return data;
};

export const getRecentActivity = async () => {
  const { data } = await api.get('/dashboard/activity');
  return data;
};

export const getTeamWorkload = async () => {
  const { data } = await api.get('/dashboard/workload');
  return data;
};
