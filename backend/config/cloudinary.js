// backend/config/cloudinary.js
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Cloudinary utility functions
class CloudinaryConfig {
  // Upload image to Cloudinary
  static async uploadImage(filePath, options = {}) {
    try {
      const uploadOptions = {
        folder: 'realestate/properties',
        quality: 'auto',
        fetch_format: 'auto',
        ...options
      };

      const result = await cloudinary.uploader.upload(filePath, uploadOptions);
      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        bytes: result.bytes
      };
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Upload multiple images
  static async uploadMultipleImages(filePaths, options = {}) {
    const uploadPromises = filePaths.map(filePath => 
      this.uploadImage(filePath, options)
    );
    
    const results = await Promise.allSettled(uploadPromises);
    
    const successful = results
      .filter(result => result.status === 'fulfilled' && result.value.success)
      .map(result => result.value);
    
    const failed = results
      .filter(result => result.status === 'rejected' || !result.value.success)
      .map(result => result.reason || result.value);
    
    return {
      successful,
      failed,
      total: filePaths.length,
      successfulCount: successful.length,
      failedCount: failed.length
    };
  }

  // Delete image from Cloudinary
  static async deleteImage(publicId) {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return {
        success: result.result === 'ok',
        result: result
      };
    } catch (error) {
      console.error('Cloudinary delete error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Generate image URL with transformations
  static generateImageUrl(publicId, transformations = {}) {
    const defaultTransformations = {
      quality: 'auto',
      fetch_format: 'auto'
    };

    const finalTransformations = { ...defaultTransformations, ...transformations };
    
    return cloudinary.url(publicId, {
      ...finalTransformations,
      secure: true
    });
  }

  // Optimize image for web
  static generateOptimizedUrl(publicId, width = 800, height = 600) {
    return this.generateImageUrl(publicId, {
      width: width,
      height: height,
      crop: 'fill',
      gravity: 'auto',
      quality: 'auto'
    });
  }

  // Generate thumbnail URL
  static generateThumbnailUrl(publicId, size = 300) {
    return this.generateImageUrl(publicId, {
      width: size,
      height: size,
      crop: 'fill',
      gravity: 'auto',
      quality: 'auto'
    });
  }

  // Check if URL is from Cloudinary
  static isCloudinaryUrl(url) {
    return url && url.includes('res.cloudinary.com');
  }

  // Extract public ID from Cloudinary URL
  static extractPublicId(url) {
    if (!this.isCloudinaryUrl(url)) return null;
    
    const matches = url.match(/upload\/(?:v\d+\/)?([^\.]+)/);
    return matches ? matches[1] : null;
  }

  // Get resource information
  static async getResourceInfo(publicId) {
    try {
      const result = await cloudinary.api.resource(publicId);
      return {
        success: true,
        resource: result
      };
    } catch (error) {
      console.error('Cloudinary resource info error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create storage for multer
  static createStorage(folder = 'realestate/uploads') {
    return new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: folder,
        format: async (req, file) => {
          // Determine format based on file mimetype
          if (file.mimetype === 'image/jpeg') return 'jpg';
          if (file.mimetype === 'image/png') return 'png';
          if (file.mimetype === 'image/webp') return 'webp';
          return 'jpg'; // default
        },
        public_id: (req, file) => {
          // Generate unique public ID
          const timestamp = Date.now();
          const randomString = Math.random().toString(36).substring(2, 15);
          return `${folder.replace(/\//g, '_')}_${timestamp}_${randomString}`;
        },
        transformation: [
          { quality: 'auto', fetch_format: 'auto' }
        ]
      },
    });
  }
}

// Predefined transformations for different use cases
CloudinaryConfig.TRANSFORMATIONS = {
  PROPERTY_MAIN: {
    width: 1200,
    height: 800,
    crop: 'fill',
    gravity: 'auto',
    quality: 'auto:good'
  },
  PROPERTY_THUMBNAIL: {
    width: 400,
    height: 300,
    crop: 'fill',
    gravity: 'auto',
    quality: 'auto:eco'
  },
  AVATAR: {
    width: 200,
    height: 200,
    crop: 'fill',
    gravity: 'face',
    quality: 'auto:good',
    radius: 'max'
  },
  DOCUMENT: {
    quality: 'auto:good',
    format: 'jpg'
  }
};

module.exports = { cloudinary, CloudinaryConfig };