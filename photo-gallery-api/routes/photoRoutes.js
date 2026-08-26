const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getGallery,
  getAllPhotos,
  uploadPhoto,
  updatePhoto,
  deletePhoto,
} = require('../controllers/photoController');

const router = express.Router();

// NOTE: '/all' must be declared before '/:photoId'-style routes,
// otherwise Express would treat 'all' as a photoId param.
router.get('/all', protect, adminOnly, getAllPhotos);
router.get('/', protect, getGallery);
router.post('/', protect, upload.single('image'), uploadPhoto);
router.put('/:photoId', protect, upload.single('image'), updatePhoto);
router.delete('/:photoId', protect, deletePhoto);

module.exports = router;
