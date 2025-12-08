import path from 'path';
import fs from 'fs';
import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';

let dbPromise: Promise<Database<sqlite3.Database, sqlite3.Statement>> | null = null;

export async function getDb() {
  if (!dbPromise) {
    const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
    const DB_PATH = path.join(DATA_DIR, 'app.db');
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

    dbPromise = open({ filename: DB_PATH, driver: sqlite3.Database });
    const db = await dbPromise;
    await db.exec('PRAGMA journal_mode = WAL;');
    await db.exec('PRAGMA foreign_keys = ON;');
    await db.exec(`CREATE TABLE IF NOT EXISTS content (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      data TEXT NOT NULL
    );`);
    const row = await db.get('SELECT id FROM content WHERE id = 1');
    if (!row) {
      await db.run('INSERT INTO content (id, data) VALUES (1, ?)', JSON.stringify({}));
    }

    // Tabel untuk menyimpan data registrasi tentor
    await db.exec(`CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      province TEXT,
      city TEXT,
      district TEXT,
      field TEXT,
      levels TEXT, -- JSON string array
      experience TEXT,
      cv_path TEXT, -- Path to uploaded CV file
      status TEXT DEFAULT 'baru',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );`);

    // Add status column if it doesn't exist (for existing databases)
    await db.exec(`ALTER TABLE registrations ADD COLUMN status TEXT DEFAULT 'baru';`).catch(() => {});
    // Add cv_path column if it doesn't exist (for existing databases)
    await db.exec(`ALTER TABLE registrations ADD COLUMN cv_path TEXT;`).catch(() => {});
  }
  return dbPromise!;
}
