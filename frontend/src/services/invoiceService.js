import api from '@/api/axios';

export const getInvoices = async () => {
  const { data } = await api.get('/invoices');
  return data;
};

export const getInvoice = async (id) => {
  const { data } = await api.get(`/invoices/${id}`);
  return data;
};

export const createInvoice = async (payload) => {
  const { data } = await api.post('/invoices', payload);
  return data;
};

export const updateInvoice = async (id, payload) => {
  const { data } = await api.put(`/invoices/${id}`, payload);
  return data;
};

export const deleteInvoice = async (id) => {
  const { data } = await api.delete(`/invoices/${id}`);
  return data;
};

export const sendInvoice = async (id) => {
  const { data } = await api.post(`/invoices/${id}/send`);
  return data;
};

export const createStripePaymentLink = async (id) => {
  const { data } = await api.post(`/invoices/${id}/stripe`);
  return data;
};

export const markInvoicePaid = async (id) => {
  const { data } = await api.post(`/invoices/${id}/mark-paid`);
  return data;
};
