const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage configuration for property images
const propertyImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'realestate/properties',
    format: async (req, file) => 'png',
    public_id: (req, file) => {
      const timestamp = Date.now();
      return `property_${timestamp}`;
    },
  },
});

// Storage configuration for user avatars
const avatarStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'realestate/avatars',
    format: async (req, file) => 'png',
    public_id: (req, file) => {
      const timestamp = Date.now();
      return `avatar_${timestamp}`;
    },
  },
});

// Storage configuration for documents
const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'realestate/documents',
    format: async (req, file) => {
      const ext = file.originalname.split('.').pop();
      return ['pdf', 'jpg', 'jpeg', 'png'].includes(ext) ? ext : 'pdf';
    },
    public_id: (req, file) => {
      const timestamp = Date.now();
      return `doc_${timestamp}`;
    },
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  // Check file types
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDF files are allowed!'), false);
  }
};

// Multer upload instances
const uploadPropertyImages = multer({
  storage: propertyImageStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB limit
  },
});

const uploadDocuments = multer({
  storage: documentStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for documents
  },
});

// Error handling middleware for multer
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files'
      });
    }
  } else if (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  next();
};

module.exports = {
  uploadPropertyImages,
  uploadAvatar,
  uploadDocuments,
  handleUploadError
};