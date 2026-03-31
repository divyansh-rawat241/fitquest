// database/db.js – PostgreSQL connection pool
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // For production with SSL (e.g., Heroku, Railway):
  // ssl: { rejectUnauthorized: false }
});

pool.on('connect', () => {
  if (process.env.NODE_ENV !== 'production') {
    console.log('📦 Connected to PostgreSQL');
  }
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err);
  process.exit(-1);
});

/**
 * Run a parameterised query.
 * @param {string} text   – SQL string with $1, $2… placeholders
 * @param {any[]}  params – Values array
 */
const query = (text, params) => pool.query(text, params);

module.exports = { query, pool };
