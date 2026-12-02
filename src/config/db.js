
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl: {
    ca: fs.readFileSync(
      path.join(__dirname, 'ca.pem')
    ),
    rejectUnauthorized: true,
  },

  decimalNumbers: true,
  waitForConnections: true,
  connectionLimit: 10,
});

pool.tx = async (fn) => {
  const c = await pool.getConnection();

  try {
    await c.beginTransaction();
    const result = await fn(c);
    await c.commit();
    return result;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
};

module.exports = pool;
