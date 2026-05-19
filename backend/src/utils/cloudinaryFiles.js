import cloudinary from '../config/cloudinary.js';

// Remove remote asset when DB row is deleted so storage does not leak orphans
export const destroyCloudinaryFile = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'auto' });
  } catch (err) {
    console.error('Cloudinary delete failed:', err.message);
  }
};
