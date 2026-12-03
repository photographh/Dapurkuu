const multer = require('multer');

const upload = multer({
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

// SEMENTARA: catat apa yang diterima server di tiap endpoint upload.
// Hapus bagian di bawah ini kalau masalahnya sudah ketemu.
const single = upload.single.bind(upload);
upload.single = (field) => {
  const mw = single(field);
  return (req, res, next) =>
    mw(req, res, (err) => {
      console.log(
        '[upload]',
        req.method,
        req.originalUrl,
        '| content-type:', req.headers['content-type'],
        '| file:', !!req.file,
        '| size:', req.file ? req.file.size : '-',
        '| error:', err ? err.message : '-'
      );
      next(err);
    });
};

module.exports = upload;