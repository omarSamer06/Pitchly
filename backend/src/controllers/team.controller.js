import crypto from 'crypto';
import User from '../models/User.model.js';
import Agency from '../models/Agency.model.js';
import { getAgencyId } from '../utils/agency.js';

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

// One-time readable password for invite flow — never persisted in plain text
const generateTempPassword = () => {
  return crypto.randomBytes(4).toString('hex');
};

export const inviteTeamMember = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required',
        data: null,
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists',
        data: null,
      });
    }

    const tempPassword = generateTempPassword();

    const user = await User.create({
      name,
      email,
      password: tempPassword,
      role: 'member',
      agency: agencyId,
    });

    const agency = await Agency.findById(agencyId);
    agency.members.push({
      user: user._id,
      role: 'member',
      joinedAt: new Date(),
    });
    await agency.save();

    const populatedUser = await User.findById(user._id).select('-password');

    return res.status(201).json({
      success: true,
      message: 'Team member invited successfully',
      data: {
        user: sanitizeUser(populatedUser),
        tempPassword,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to invite team member',
      data: null,
    });
  }
};

export const getTeamMembers = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);

    const agency = await Agency.findById(agencyId).populate({
      path: 'members.user',
      select: '-password',
    });

    if (!agency) {
      return res.status(404).json({
        success: false,
        message: 'Agency not found',
        data: null,
      });
    }

    const members = agency.members
      .filter((m) => m.user?.isActive !== false)
      .map((m) => ({
        _id: m._id,
        user: sanitizeUser(m.user),
        role: m.role,
        joinedAt: m.joinedAt,
      }));

    return res.status(200).json({
      success: true,
      message: 'Team members retrieved successfully',
      data: { members },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve team members',
      data: null,
    });
  }
};

export const updateTeamMember = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const { role } = req.body;
    const memberUserId = req.params.id;

    if (!role || !['owner', 'member'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Valid role (owner or member) is required',
        data: null,
      });
    }

    const agency = await Agency.findById(agencyId);
    if (!agency) {
      return res.status(404).json({
        success: false,
        message: 'Agency not found',
        data: null,
      });
    }

    const memberEntry = agency.members.find(
      (m) => m.user.toString() === memberUserId
    );

    if (!memberEntry) {
      return res.status(404).json({
        success: false,
        message: 'Team member not found',
        data: null,
      });
    }

    // Agency owner role is fixed — only non-owner members can be reassigned
    if (memberEntry.role === 'owner' && role !== 'owner') {
      return res.status(400).json({
        success: false,
        message: 'Cannot change the agency owner role',
        data: null,
      });
    }

    memberEntry.role = role;
    await agency.save();

    await User.findByIdAndUpdate(memberUserId, { role });

    const updatedAgency = await Agency.findById(agencyId).populate({
      path: 'members.user',
      select: '-password',
    });

    const updatedMember = updatedAgency.members.find(
      (m) => m.user._id.toString() === memberUserId
    );

    return res.status(200).json({
      success: true,
      message: 'Team member updated successfully',
      data: {
        member: {
          _id: updatedMember._id,
          user: sanitizeUser(updatedMember.user),
          role: updatedMember.role,
          joinedAt: updatedMember.joinedAt,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update team member',
      data: null,
    });
  }
};

export const removeTeamMember = async (req, res) => {
  try {
    const agencyId = getAgencyId(req.user);
    const memberUserId = req.params.id;

    if (memberUserId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove yourself from the team',
        data: null,
      });
    }

    const agency = await Agency.findById(agencyId);
    if (!agency) {
      return res.status(404).json({
        success: false,
        message: 'Agency not found',
        data: null,
      });
    }

    const memberIndex = agency.members.findIndex(
      (m) => m.user.toString() === memberUserId
    );

    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Team member not found',
        data: null,
      });
    }

    if (agency.members[memberIndex].role === 'owner') {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove the agency owner',
        data: null,
      });
    }

    agency.members.splice(memberIndex, 1);
    await agency.save();

    await User.findByIdAndUpdate(memberUserId, { isActive: false });

    return res.status(200).json({
      success: true,
      message: 'Team member removed successfully',
      data: null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to remove team member',
      data: null,
    });
  }
};
