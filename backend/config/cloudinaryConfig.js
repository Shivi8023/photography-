const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Robust Storage Engine Setup for Multiple Bulk Uploads
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: 'rk_studio_gallery', // Cloudinary par isi folder ke andar saari photos jayengi
      format: 'jpeg', // Force standard web format to save cloud bandwidth
      public_id: `${Date.now()}-${file.originalname.split('.')[0]}` // Unique dynamic asset naming configuration
    };
  }
});

// Configure Multer engine to parse multiple data streams smoothly
const uploadCloud = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // Strict 10MB per image upper safety cap
});

module.exports = uploadCloud;