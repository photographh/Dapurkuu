
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const h = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const { uploadImage } = require('../config/cloudinary');

// Menampilkan profil pengguna.
exports.get = h(async (req, res) => {
  const [[u]] = await db.query(
    `SELECT id, nama, email, role, no_hp, alamat, foto
     FROM users
     WHERE id = ?`,
    [req.user.id]
  );

  if (!u) {
    throw httpError(404, 'Akun tidak ditemukan.');
  }

  res.json(u);
});

// Memperbarui informasi profil.
exports.update = h(async (req, res) => {
  const {
    nama,
    no_hp = null,
    alamat = null,
  } = req.body;

  await db.query(
    `UPDATE users
     SET nama = ?, no_hp = ?, alamat = ?
     WHERE id = ?`,
    [nama, no_hp, alamat, req.user.id]
  );

  res.json({
    message: 'Profil diperbarui.',
  });
});

// Mengunggah foto profil.
exports.photo = h(async (req, res) => {
  if (!req.file) {
    throw httpError(400, 'Foto wajib diunggah.');
  }

  const url = await uploadImage(req.file, 'profiles');

  await db.query(
    'UPDATE users SET foto = ? WHERE id = ?',
    [url, req.user.id]
  );

  res.json({
    message: 'Foto profil diperbarui.',
    foto: url,
  });
});

// Mengubah password.
exports.password = h(async (req, res) => {
  const {
    password_lama,
    password_baru,
  } = req.body;

  const [[u]] = await db.query(
    'SELECT password FROM users WHERE id = ?',
    [req.user.id]
  );

  if (!u) {
    throw httpError(404, 'Akun tidak ditemukan.');
  }

  const cocok = await bcrypt.compare(
    password_lama,
    u.password
  );

  if (!cocok) {
    throw httpError(400, 'Password lama salah.');
  }

  const passwordHash = await bcrypt.hash(password_baru, 10);

  await db.query(
    'UPDATE users SET password = ? WHERE id = ?',
    [passwordHash, req.user.id]
  );

  res.json({
    message: 'Password diganti.',
  });
});
