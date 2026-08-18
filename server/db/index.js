import sqlite3 from 'sqlite3';
import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;
const DATABASE_URL = process.env.DATABASE_URL || '';

let isPostgres = false;
let pgPool = null;
let sqliteDb = null;

const DB_PATH = path.resolve(__dirname, '../../database.sqlite');
const SCHEMA_PATH = path.resolve(__dirname, 'schema.sql');

if (DATABASE_URL && (DATABASE_URL.startsWith('postgres://') || DATABASE_URL.startsWith('postgresql://'))) {
  isPostgres = true;
  pgPool = new Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  console.log('Connected to Supabase PostgreSQL database.');
} else {
  sqliteDb = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Failed to open local SQLite database:', err);
    } else {
      console.log('Connected to Local SQLite database at', DB_PATH);
    }
  });
  sqliteDb.run('PRAGMA foreign_keys = ON;');
}

// Convert ? to $1, $2 for PostgreSQL
function formatPgQuery(sql) {
  let paramIndex = 1;
  return sql.replace(/\?/g, () => `$${paramIndex++}`);
}

export async function initDB() {
  if (isPostgres) {
    try {
      const client = await pgPool.connect();
      client.release();
      console.log('Supabase PostgreSQL connection verified successfully.');
    } catch (err) {
      console.error('Failed to connect to Supabase PostgreSQL. Falling back to SQLite:', err.message);
      isPostgres = false;
      sqliteDb = new sqlite3.Database(DB_PATH);
      sqliteDb.run('PRAGMA foreign_keys = ON;');
    }
  }

  if (!isPostgres) {
    return new Promise((resolve, reject) => {
      const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
      sqliteDb.exec(schema, (err) => {
        if (err) return reject(err);
        console.log('SQLite database schema successfully initialized.');
        resolve();
      });
    });
  }
}

export async function getOne(sql, params = []) {
  if (isPostgres) {
    const formattedSql = formatPgQuery(sql);
    const res = await pgPool.query(formattedSql, params);
    return res.rows[0] || null;
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.get(sql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row || null);
      });
    });
  }
}

export async function getAll(sql, params = []) {
  if (isPostgres) {
    const formattedSql = formatPgQuery(sql);
    const res = await pgPool.query(formattedSql, params);
    return res.rows || [];
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });
  }
}

export async function runQuery(sql, params = []) {
  if (isPostgres) {
    const formattedSql = formatPgQuery(sql);
    const res = await pgPool.query(formattedSql, params);
    return { changes: res.rowCount, lastID: null };
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.run(sql, params, function (err) {
        if (err) return reject(err);
        resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  }
}

export default { getOne, getAll, runQuery, initDB };
