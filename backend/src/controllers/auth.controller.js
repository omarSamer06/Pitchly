import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import Agency from '../models/Agency.model.js';

const signToken = (user) => {
  const agencyId = user.agency?._id ?? user.agency;
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      agencyId,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

// Register a new agency with its owner account in a single transaction flow
export const registerAgency = async (req, res) => {
  try {
    const { agencyName, ownerName, email, password } = req.body;

    if (!agencyName || !ownerName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
        data: null,
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists',
        data: null,
      });
    }

    const agency = await Agency.create({
      name: agencyName,
    });

    const user = await User.create({
      name: ownerName,
      email,
      password,
      role: 'owner',
      agency: agency._id,
    });

    agency.owner = user._id;
    agency.members.push({
      user: user._id,
      role: 'owner',
      joinedAt: new Date(),
    });
    await agency.save();

    const populatedUser = await User.findById(user._id)
      .select('-password')
      .populate('agency');

    const token = signToken(populatedUser);

    return res.status(201).json({
      success: true,
      message: 'Agency registered successfully',
      data: {
        token,
        user: sanitizeUser(populatedUser),
        agency,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Registration failed',
      data: null,
    });
  }
};

// Authenticate user with email and password
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        data: null,
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('agency')
      .populate('clientProfile', 'name email company');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Login failed',
      data: null,
    });
  }
};

// Return the currently authenticated user profile
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('agency')
      .populate('clientProfile', 'name email company');

    return res.status(200).json({
      success: true,
      message: 'User profile retrieved',
      data: { user: sanitizeUser(user) },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve profile',
      data: null,
    });
  }
};
