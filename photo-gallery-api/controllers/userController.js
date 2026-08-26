const User = require('../models/User');

// @route  GET /api/users/me
// @desc   Return the authenticated user's profile
// @access Private
const getMe = async (req, res) => {
  return res.status(200).json(req.user.toJSON());
};

// @route  PUT /api/users/me
// @desc   Update the authenticated user's username and/or email
// @access Private
const updateMe = async (req, res) => {
  try {
    const { username, email } = req.body;

    if (!username && !email) {
      return res.status(400).json({ message: 'Provide at least a username or email to update' });
    }

    if (email) {
      const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } });
      if (existing) {
        return res.status(409).json({ message: 'That email is already in use by another account' });
      }
    }

    if (username) req.user.username = username;
    if (email) req.user.email = email.toLowerCase();

    await req.user.save();

    return res.status(200).json(req.user.toJSON());
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

// @route  GET /api/users
// @desc   Return all registered users
// @access Private/Admin
const getAllUsers = async (_req, res) => {
  try {
    const users = await User.find();
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

// @route  DELETE /api/users/:userId
// @desc   Delete a user account
// @access Private/Admin
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'Administrators cannot delete their own account through this route' });
    }

    await user.deleteOne();

    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
};

// @route  PUT /api/users/:userId/promote
// @desc   Change a user's role from 'user' to 'admin'
// @access Private/Admin
const promoteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = 'admin';
    await user.save();

    return res.status(200).json(user.toJSON());
  } catch (error) {
    return res.status(500).json({ message: 'Failed to promote user', error: error.message });
  }
};

// @route  PUT /api/users/:userId/demote
// @desc   Change a user's role from 'admin' to 'user'
// @access Private/Admin
const demoteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'Administrators cannot demote themselves' });
    }

    user.role = 'user';
    await user.save();

    return res.status(200).json(user.toJSON());
  } catch (error) {
    return res.status(500).json({ message: 'Failed to demote user', error: error.message });
  }
};

module.exports = {
  getMe,
  updateMe,
  getAllUsers,
  deleteUser,
  promoteUser,
  demoteUser,
};
