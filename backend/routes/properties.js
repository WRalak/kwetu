const express = require('express');
const { propertyValidation, paginationValidation, idParamValidation } = require('../middleware/validation');
const propertyController = require('../controllers/propertyController');
const { auth, landlordOrAgentAuth, verifiedUserAuth } = require('../middleware/auth');
const { uploadPropertyImages, handleUploadError } = require('../middleware/upload');
const { propertyCreationLimiter } = require('../middleware/rateLimit');

const router = express.Router();

// @route   GET /api/properties
// @desc    Get all properties with filters
// @access  Public
router.get('/', paginationValidation, propertyController.searchProperties);

// @route   GET /api/properties/featured
// @desc    Get featured properties
// @access  Public
router.get('/featured', propertyController.getFeaturedProperties);

// @route   GET /api/properties/user
// @desc    Get user's properties
// @access  Private
router.get('/user', auth, paginationValidation, propertyController.getUserProperties);

// @route   GET /api/properties/:id
// @desc    Get property by ID
// @access  Public
router.get('/:id', idParamValidation, propertyController.getPropertyById);

// @route   POST /api/properties
// @desc    Create new property
// @access  Private (Landlord/Agent)
router.post('/', auth, landlordOrAgentAuth, verifiedUserAuth, propertyCreationLimiter, propertyValidation, propertyController.createProperty);

// @route   PUT /api/properties/:id
// @desc    Update property
// @access  Private (Owner/Admin)
router.put('/:id', auth, idParamValidation, propertyController.updateProperty);

// @route   DELETE /api/properties/:id
// @desc    Delete property
// @access  Private (Owner/Admin)
router.delete('/:id', auth, idParamValidation, propertyController.deleteProperty);

// Image upload route
router.post('/:id/images', auth, uploadPropertyImages.array('images', 10), handleUploadError, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this property'
      });
    }

    const images = req.files.map(file => ({
      url: file.path,
      caption: file.originalname
    }));

    property.media.images.push(...images);
    await property.save();

    res.json({
      success: true,
      message: 'Images uploaded successfully',
      images: property.media.images
    });
  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;