// routes/uploads.js
const express = require('express');
const { uploadImage, uploadImages, handleUploadErrors } = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Upload single image
// @route   POST /api/uploads/image
// @access  Private/Admin
router.post('/image', protect, authorize('admin'), uploadImage, handleUploadErrors, (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please upload an image file'
    });
  }

  res.status(200).json({
    success: true,
    data: {
      filename: req.file.filename,
      path: `/uploads/images/${req.file.filename}`,
      size: req.file.size,
      mimetype: req.file.mimetype
    }
  });
});

// @desc    Upload multiple images
// @route   POST /api/uploads/images
// @access  Private/Admin
router.post('/images', protect, authorize('admin'), uploadImages, handleUploadErrors, (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please upload image files'
    });
  }

  const files = req.files.map(file => ({
    filename: file.filename,
    path: `/uploads/images/${file.filename}`,
    size: file.size,
    mimetype: file.mimetype
  }));

  res.status(200).json({
    success: true,
    data: files
  });
});

module.exports = router;