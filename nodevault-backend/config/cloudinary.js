const cloudinary = require('cloudinary').v2;

const configureCloudinary = () => {
  const required = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
  required.forEach((key) => {
    if (!process.env[key]) throw new Error(`${key} is required`);
  });
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
  return cloudinary;
};

module.exports = { cloudinary, configureCloudinary };
