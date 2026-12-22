const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const DataStore = require('../utils/dataStore');

const sanitizeUser = (user) => {
  if (!user) return null;
  const userObj = user.toObject ? user.toObject() : (user._doc ? { ...user._doc } : { ...user });
  delete userObj.password;
  return userObj;
};

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'smartmeal_super_secure_secret_key_sliit_2026',
    { expiresIn: '7d' }
  );
};

// @desc Register a new customer
// @route POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, valid email, password and phone number.',
      });
    }

    const existingUser = await DataStore.users.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const newUser = await DataStore.users.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      phone: phone.trim(),
      role: role && ['customer', 'admin', 'kitchen', 'delivery', 'finance'].includes(role) ? role : 'customer',
      savedAddresses: [],
      isActive: true,
    });

    // Log audit
    await DataStore.auditLogs.create({
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: newUser._id.toString(),
      performedBy: newUser._id,
      performedByName: newUser.name,
      performedByRole: newUser.role,
      details: `New account registered for ${newUser.name} (${newUser.email}).`,
    });

    const token = generateToken(newUser._id, newUser.role);
    const userObj = sanitizeUser(newUser);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: userObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Login user (email or phone)
// @route POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body;
    const loginTarget = (identifier || email || '').trim().toLowerCase();

    if (!loginTarget || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/phone and password.',
      });
    }

    const allUsers = await DataStore.users.find();
    const user = allUsers.find(
      (u) =>
        (u.email && u.email.toLowerCase() === loginTarget) ||
        (u.phone && u.phone.replace(/\s+/g, '') === loginTarget.replace(/\s+/g, ''))
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated by the system administrator.',
      });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Password is incorrect.',
      });
    }

    const token = generateToken(user._id, user.role);
    const userObj = sanitizeUser(user);

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: userObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get current user profile
// @route GET /api/auth/profile
const getProfile = async (req, res, next) => {
  try {
    const user = await DataStore.users.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    const userObj = sanitizeUser(user);
    res.json({ success: true, user: userObj });
  } catch (error) {
    next(error);
  }
};

// @desc Update user profile
// @route PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, password } = req.body;
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone.trim();
    if (password && password.length >= 6) {
      const salt = bcrypt.genSaltSync(10);
      updateData.password = bcrypt.hashSync(password, salt);
    }

    const updated = await DataStore.users.findByIdAndUpdate(req.user._id, updateData);
    const userObj = sanitizeUser(updated);

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: userObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Add a delivery address
// @route POST /api/auth/addresses
const addAddress = async (req, res, next) => {
  try {
    const { label, street, city, postalCode, instructions, isDefault } = req.body;
    if (!street || !city) {
      return res.status(400).json({ success: false, message: 'Street and city are required.' });
    }

    const user = await DataStore.users.findById(req.user._id);
    const addresses = (user && user.savedAddresses) || [];

    if (isDefault) {
      addresses.forEach((a) => (a.isDefault = false));
    }

    const newAddress = {
      _id: Date.now().toString(),
      label: label || 'Home',
      street,
      city,
      postalCode: postalCode || '',
      instructions: instructions || '',
      isDefault: isDefault || addresses.length === 0,
    };

    addresses.push(newAddress);
    const updated = await DataStore.users.findByIdAndUpdate(req.user._id, { savedAddresses: addresses });
    const userObj = sanitizeUser(updated);

    res.status(201).json({
      success: true,
      message: 'Address saved to address book.',
      addresses: userObj ? userObj.savedAddresses : addresses,
      user: userObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete an address
// @route DELETE /api/auth/addresses/:id
const deleteAddress = async (req, res, next) => {
  try {
    const user = await DataStore.users.findById(req.user._id);
    const filtered = (user && user.savedAddresses ? user.savedAddresses : []).filter((a) => a._id.toString() !== req.params.id);
    const updated = await DataStore.users.findByIdAndUpdate(req.user._id, { savedAddresses: filtered });
    const userObj = sanitizeUser(updated);

    res.json({
      success: true,
      message: 'Address removed successfully.',
      addresses: updated ? (updated.savedAddresses || filtered) : filtered,
      user: userObj,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all staff & users (Admin view)
// @route GET /api/auth/users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await DataStore.users.find();
    const sanitized = users.map((u) => sanitizeUser(u));
    res.json({ success: true, count: sanitized.length, users: sanitized });
  } catch (error) {
    next(error);
  }
};

// @desc Update user role or active status (Admin)
// @route PUT /api/auth/users/:id
const updateUserRole = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const update = {};
    if (role) update.role = role;
    if (isActive !== undefined) update.isActive = isActive;

    const updated = await DataStore.users.findByIdAndUpdate(req.params.id, update);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await DataStore.auditLogs.create({
      action: 'USER_ROLE_UPDATED',
      entityType: 'User',
      entityId: req.params.id,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Updated role/status of ${updated.name} to role: ${updated.role}, active: ${updated.isActive}.`,
    });

    const userObj = sanitizeUser(updated);
    res.json({ success: true, message: 'User privileges updated.', user: userObj });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  addAddress,
  deleteAddress,
  getAllUsers,
  updateUserRole,
};
