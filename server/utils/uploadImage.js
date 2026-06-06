const cloudinary = require('../config/cloudinary');

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const dataURI = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    cloudinary.uploader.upload(
      dataURI,
      { folder: 'pos-products', resource_type: 'image' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
  });
};

const uploadImages = async (files) => {
  if (!files || files.length === 0) return [];
  return Promise.all(files.map((file) => uploadToCloudinary(file)));
};

module.exports = { uploadToCloudinary, uploadImages };
