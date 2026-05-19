import { Readable } from 'stream';
import Deliverable from '../models/Deliverable.model.js';
import cloudinary from '../config/cloudinary.js';
import { getAgencyId } from '../utils/agency.js';
import { findCampaignForUser } from '../utils/campaignAccess.js';
import { destroyCloudinaryFile } from '../utils/cloudinaryFiles.js';

const deliverablePopulate = [
  { path: 'assignedTo', select: 'name email' },
  { path: 'comments.user', select: 'name email role' },
];

const findDeliverableForCampaign = async (deliverableId, campaignId, agencyId) => {
  return Deliverable.findOne({
    _id: deliverableId,
    campaign: campaignId,
    agency: agencyId,
  });
};

const uploadBufferToCloudinary = (buffer, originalname) =>
  new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder: 'pitchly/deliverables',
        resource_type: 'auto',
        public_id: `deliverable_${Date.now()}_${originalname?.replace(/\s+/g, '_') || 'file'}`,
      },
      (err, result) => {
        if (err) reject(err);
        else resolve(result);
      }
    );
    Readable.from(buffer).pipe(upload);
  });

export const createDeliverable = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const agencyId = getAgencyId(req.user);
    const { title, description, assignedTo, status, type, dueDate } = req.body;

    if (!title || !type) {
      return res.status(400).json({
        success: false,
        message: 'Title and type are required',
        data: null,
      });
    }

    const deliverable = await Deliverable.create({
      title,
      description,
      campaign: campaign._id,
      agency: agencyId,
      assignedTo,
      status: status || 'draft',
      type,
      dueDate,
    });

    const populated = await Deliverable.findById(deliverable._id).populate(
      deliverablePopulate
    );

    return res.status(201).json({
      success: true,
      message: 'Deliverable created successfully',
      data: { deliverable: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create deliverable',
      data: null,
    });
  }
};

export const getDeliverables = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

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

    return res.status(200).json({
      success: true,
      message: 'Deliverables retrieved successfully',
      data: { deliverables },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve deliverables',
      data: null,
    });
  }
};

export const updateDeliverable = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const agencyId = getAgencyId(req.user);
    const deliverable = await findDeliverableForCampaign(
      req.params.dId,
      campaign._id,
      agencyId
    );

    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
        data: null,
      });
    }

    const { title, description, assignedTo, status, type, dueDate } = req.body;

    if (title !== undefined) deliverable.title = title;
    if (description !== undefined) deliverable.description = description;
    if (assignedTo !== undefined) deliverable.assignedTo = assignedTo || null;
    if (status !== undefined) deliverable.status = status;
    if (type !== undefined) deliverable.type = type;
    if (dueDate !== undefined) deliverable.dueDate = dueDate;

    await deliverable.save();

    const populated = await Deliverable.findById(deliverable._id).populate(
      deliverablePopulate
    );

    return res.status(200).json({
      success: true,
      message: 'Deliverable updated successfully',
      data: { deliverable: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update deliverable',
      data: null,
    });
  }
};

export const deleteDeliverable = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const agencyId = getAgencyId(req.user);
    const deliverable = await findDeliverableForCampaign(
      req.params.dId,
      campaign._id,
      agencyId
    );

    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
        data: null,
      });
    }

    await destroyCloudinaryFile(deliverable.filePublicId);
    await deliverable.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Deliverable deleted successfully',
      data: null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete deliverable',
      data: null,
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    const { text, visibleToClient } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment text is required',
        data: null,
      });
    }

    const agencyId = getAgencyId(req.user);
    const deliverable = await findDeliverableForCampaign(
      req.params.dId,
      campaign._id,
      agencyId
    );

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
      fromClient: false,
      visibleToClient: Boolean(visibleToClient),
      createdAt: new Date(),
    });

    await deliverable.save();

    const populated = await Deliverable.findById(deliverable._id).populate(
      deliverablePopulate
    );

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: { deliverable: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to add comment',
      data: null,
    });
  }
};

export const uploadFile = async (req, res) => {
  try {
    const campaign = await findCampaignForUser(req.params.id, req.user);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found',
        data: null,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
        data: null,
      });
    }

    const agencyId = getAgencyId(req.user);
    const deliverable = await findDeliverableForCampaign(
      req.params.dId,
      campaign._id,
      agencyId
    );

    if (!deliverable) {
      return res.status(404).json({
        success: false,
        message: 'Deliverable not found',
        data: null,
      });
    }

    // Replace existing asset before attaching new URL to avoid orphaned Cloudinary files
    if (deliverable.filePublicId) {
      await destroyCloudinaryFile(deliverable.filePublicId);
    }

    const result = await uploadBufferToCloudinary(
      req.file.buffer,
      req.file.originalname
    );

    deliverable.fileUrl = result.secure_url;
    deliverable.filePublicId = result.public_id;
    await deliverable.save();

    const populated = await Deliverable.findById(deliverable._id).populate(
      deliverablePopulate
    );

    return res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: { deliverable: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload file',
      data: null,
    });
  }
};
