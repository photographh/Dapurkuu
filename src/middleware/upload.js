
const multer = require('multer');
const path = require('path');

module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, f, cb) =>
    /\.(jpe?g|png|webp)$/i.test(f.originalname)
      ? cb(null, true)
      : cb(
          Object.assign(
            new Error('File harus berupa gambar (jpg, png, webp).'),
            { status: 400 }
          )
        ),
});
