const cloudinary = require('./cloudinary');
const { httpError } = require('./httpError');

// Menggantikan utils/blob.js. Nama fungsi sama, jadi controller cukup ganti import.
// file   : objek dari multer (memoryStorage), butuh file.buffer
// folder : 'products' | 'profiles' | 'payments'
// return : URL https lengkap (secure_url) yang disimpan di kolom foto / bukti_transfer
exports.uploadImage = (file, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `dapurku/${folder}`,
        resource_type: 'image',
        // Batasi sisi terpanjang 1200px dan kompres otomatis supaya hemat kuota.
        transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto' }],
      },
      (err, result) => {
        if (err) {
          console.error('Cloudinary error:', err.message || err);
          return reject(httpError(502, 'Gagal mengunggah gambar. Coba lagi.'));
        }
        resolve(result.secure_url);
      }
    );
    stream.end(file.buffer);
  });
