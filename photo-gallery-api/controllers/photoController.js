const Photo = require('../models/Photo');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinary');

// @route  GET /api/photos
// @desc   Return the photos displayed in the gallery (everyone's photos, for browsing)
// @access Private
const getGallery = async (_req, res) => {
  try {
    const photos = await Photo.find()
      .populate('owner', 'username email role')
      .sort({ createdAt: -1 });

    return res.status(200).json(photos);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch gallery', error: error.message });
  }
};

// @route  GET /api/photos/all
// @desc   Return all uploaded photos (admin view, identical dataset but explicit admin-only route)
// @access Private/Admin
const getAllPhotos = async (_req, res) => {
  try {
    const photos = await Photo.find()
      .populate('owner', 'username email role')
      .sort({ createdAt: -1 });

    return res.status(200).json(photos);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch photos', error: error.message });
  }
};

// @route  POST /api/photos
// @desc   Upload a photo to Cloudinary and save its record
// @access Private
const uploadPhoto = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'An image file is required' });
    }

    const result = await uploadToCloudinary(req.file.buffer);

    const photo = await Photo.create({
      title,
      description: description || '',
      imageUrl: result.secure_url,
      cloudinaryPublicId: result.public_id,
      owner: req.user._id,
    });

    const populatedPhoto = await photo.populate('owner', 'username email role');

    return res.status(201).json(populatedPhoto);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to upload photo', error: error.message });
  }
};

// @route  PUT /api/photos/:photoId
// @desc   Update a photo's title, description, or image
// @access Private (owner or admin)
const updatePhoto = async (req, res) => {
  try {
    const { photoId } = req.params;
    const { title, description } = req.body;

    const photo = await Photo.findById(photoId);
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    const isOwner = String(photo.owner) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this photo' });
    }

    if (title !== undefined) photo.title = title;
    if (description !== undefined) photo.description = description;

    // If a new image was supplied, upload it first, then delete the old asset
    // only after the replacement succeeds, so we never end up with no image.
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      const oldPublicId = photo.cloudinaryPublicId;

      photo.imageUrl = result.secure_url;
      photo.cloudinaryPublicId = result.public_id;

      await deleteFromCloudinary(oldPublicId);
    }

    await photo.save();
    const populatedPhoto = await photo.populate('owner', 'username email role');

    return res.status(200).json(populatedPhoto);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update photo', error: error.message });
  }
};

// @route  DELETE /api/photos/:photoId
// @desc   Delete a photo record and its Cloudinary asset
// @access Private (owner or admin)
const deletePhoto = async (req, res) => {
  try {
    const { photoId } = req.params;

    const photo = await Photo.findById(photoId);
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    const isOwner = String(photo.owner) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this photo' });
    }

    await deleteFromCloudinary(photo.cloudinaryPublicId);
    await photo.deleteOne();

    return res.status(200).json({ message: 'Photo deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete photo', error: error.message });
  }
};

module.exports = {
  getGallery,
  getAllPhotos,
  uploadPhoto,
  updatePhoto,
  deletePhoto,
};
