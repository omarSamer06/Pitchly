import Client from '../models/Client.model.js';
import { getAgencyId } from '../utils/agency.js';

// Scope queries to the caller's agency so cross-tenant access is impossible
const findClientForAgency = async (clientId, agencyId) => {
  return Client.findOne({ _id: clientId, agency: agencyId });
};

export const createClient = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const { name, email, company, phone, notes, portalAccess } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required',
        data: null,
      });
    }

    const client = await Client.create({
      name,
      email,
      company,
      phone,
      notes,
      portalAccess: portalAccess ?? false,
      agency: agencyId,
    });

    return res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: { client },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create client',
      data: null,
    });
  }
};

export const getClients = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const clients = await Client.find({ agency: agencyId }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Clients retrieved successfully',
      data: { clients },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve clients',
      data: null,
    });
  }
};

export const getClient = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const client = await findClientForAgency(req.params.id, agencyId);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Client retrieved successfully',
      data: { client },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve client',
      data: null,
    });
  }
};

export const updateClient = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const client = await findClientForAgency(req.params.id, agencyId);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
        data: null,
      });
    }

    const { name, email, company, phone, notes, portalAccess } = req.body;

    if (name !== undefined) client.name = name;
    if (email !== undefined) client.email = email;
    if (company !== undefined) client.company = company;
    if (phone !== undefined) client.phone = phone;
    if (notes !== undefined) client.notes = notes;
    if (portalAccess !== undefined) client.portalAccess = portalAccess;

    await client.save();

    return res.status(200).json({
      success: true,
      message: 'Client updated successfully',
      data: { client },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update client',
      data: null,
    });
  }
};

export const deleteClient = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const client = await findClientForAgency(req.params.id, agencyId);

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found',
        data: null,
      });
    }

    await client.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Client deleted successfully',
      data: null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete client',
      data: null,
    });
  }
};
