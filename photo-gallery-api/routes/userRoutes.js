const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const {
  getMe,
  updateMe,
  getAllUsers,
  deleteUser,
  promoteUser,
  demoteUser,
} = require('../controllers/userController');

const router = express.Router();

router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);

router.get('/', protect, adminOnly, getAllUsers);
router.delete('/:userId', protect, adminOnly, deleteUser);
router.put('/:userId/promote', protect, adminOnly, promoteUser);
router.put('/:userId/demote', protect, adminOnly, demoteUser);

module.exports = router;
