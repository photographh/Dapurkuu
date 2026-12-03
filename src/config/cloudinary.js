const cloudinary = require('cloudinary').v2;

// Kalau CLOUDINARY_CLOUD_NAME diisi, pakai 3 variabel terpisah.
// Kalau tidak, SDK otomatis membaca CLOUDINARY_URL (kalau ada).
if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

cloudinary.config({ secure: true });

module.exports = cloudinary;
