const User = require('../models/User');

// GET /api/users/me
const getProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      name: req.user.name,
      phone: req.user.phone,
      avatar: req.user.avatar,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/me
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      id: updated._id,
      username: updated.username,
      email: updated.email,
      name: updated.name,
      phone: updated.phone,
      avatar: updated.avatar,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/me/password
const updatePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Old and new passwords are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(oldPassword);

    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save(); // triggers pre-save hash

    res.status(200).json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, updatePassword };
