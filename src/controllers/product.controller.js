const db = require('../config/db');
const h = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const { saveTiers } = require('../utils/price');
const { uploadImage } = require('../config/cloudinary');

exports.create = h(async (req, res) => {
  const {
    nama,
    kategori,
    harga_dasar,
    stok_kg,
    satuan = 'kg',
    deskripsi = '',
  } = req.body;

  if (!['kg', 'pcs'].includes(satuan)) {
    throw httpError(400, 'Satuan harus kg atau pcs.');
  }

  const stok = Number(stok_kg);
  const harga = Number(harga_dasar);

  if (!Number.isFinite(stok) || stok < 0 ||
      !Number.isFinite(harga) || harga <= 0) {
    throw httpError(400, 'Stok atau harga tidak valid.');
  }

  if (satuan === 'pcs' && !Number.isInteger(stok)) {
    throw httpError(400, 'Stok Pcs harus berupa bilangan bulat.');
  }

  // Upload foto setelah validasi lolos, sebelum masuk transaksi DB.
  const foto = req.file ? await uploadImage(req.file, 'products') : null;

  const id = await db.tx(async (c) => {
    const [r] = await c.query(
      `INSERT INTO products
      (nama, kategori, deskripsi, harga_dasar, stok_kg, satuan, foto)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nama, kategori, deskripsi, harga, stok, satuan, foto]
    );

    if (satuan === 'kg') {
      await saveTiers(c, r.insertId, harga);
    }

    return r.insertId;
  });

  res.status(201).json({ id });
});

exports.update = h(async (req, res) => {
  const {
    nama,
    kategori,
    harga_dasar,
    stok_kg,
    satuan = 'kg',
    deskripsi = '',
  } = req.body;

  if (!['kg', 'pcs'].includes(satuan)) {
    throw httpError(400, 'Satuan harus kg atau pcs.');
  }

  const stok = Number(stok_kg);
  const harga = Number(harga_dasar);

  if (!Number.isFinite(stok) || stok < 0 ||
      !Number.isFinite(harga) || harga <= 0) {
    throw httpError(400, 'Stok atau harga tidak valid.');
  }

  if (satuan === 'pcs' && !Number.isInteger(stok)) {
    throw httpError(400, 'Stok Pcs harus berupa bilangan bulat.');
  }

  // Kalau tidak ada foto baru, foto lama dipertahankan lewat COALESCE.
  const foto = req.file ? await uploadImage(req.file, 'products') : null;

  await db.tx(async (c) => {
    const [r] = await c.query(
      `UPDATE products
      SET nama = ?, kategori = ?, deskripsi = ?,
          harga_dasar = ?, stok_kg = ?, satuan = ?,
          foto = COALESCE(?, foto)
      WHERE id = ?`,
      [
        nama, kategori, deskripsi, harga, stok,
        satuan, foto,
        req.params.id,
      ]
    );

    if (!r.affectedRows) {
      const [[existing]] = await c.query(
        'SELECT id FROM products WHERE id = ?',
        [req.params.id]
      );
      if (!existing) throw httpError(404, 'Produk tidak ditemukan.');
    }

    if (satuan === 'kg') {
      await saveTiers(c, Number(req.params.id), harga);
    }
  });

  res.json({
    message: 'Produk diperbarui.',
    debug: { file: !!req.file, size: req.file ? req.file.size : null, foto, ct: req.headers['content-type'] },
  });
});

exports.list = h(async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM products ORDER BY id'
  );

  const [tiers] = await db.query(
    `SELECT product_id, min_kg, harga_per_kg
     FROM price_tiers
     WHERE untuk_role = ?
     ORDER BY min_kg`,
    [req.user.role === 'reseller' ? 'reseller' : 'pelanggan']
  );

  res.json(
    rows.map(p => ({
      ...p,
      tiers: tiers.filter(t => t.product_id === p.id),
    }))
  );
});

exports.remove = h(async (req, res) => {
  const [r] = await db.query(
    'DELETE FROM products WHERE id = ?',
    [req.params.id]
  );

  if (!r.affectedRows) {
    throw httpError(404, 'Produk tidak ditemukan.');
  }

  res.json({ message: 'Produk dihapus.' });
});