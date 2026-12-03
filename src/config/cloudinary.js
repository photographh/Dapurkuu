
const cloudinaryPackage = require('cloudinary');
const cloudinary = cloudinaryPackage.v2;

console.log('[CLOUDINARY CHECK]', {
  version: require('cloudinary/package.json').version,
  hasV2: !!cloudinary,
  hasUploader: !!cloudinary?.uploader,
  uploadStream: typeof cloudinary?.uploader?.upload_stream,
  modulePath: require.resolve('cloudinary'),
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function uploadImage(file, folder = 'products') {
  if (!file || !file.buffer) {
    throw new Error('File gambar tidak ditemukan.');
  }

  return new Promise((resolve, reject) => {
    console.log('[CLOUDINARY RUNTIME]', {
      cloudinary: !!cloudinary,
      uploader: !!cloudinary?.uploader,
      uploadStream: typeof cloudinary?.uploader?.upload_stream,
    });

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );

    uploadStream.end(file.buffer);
  });
}

module.exports = {
  cloudinary,
  uploadImage,
};
