import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'vtu_cache.db');
const db = new DatabaseSync(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS student_cache (
    usn TEXT PRIMARY KEY,
    student_name TEXT,
    college_name TEXT,
    branch_name TEXT,
    scheme TEXT,
    data_json TEXT NOT NULL,
    source TEXT DEFAULT 'portal',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS query_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usn TEXT,
    source TEXT,
    queried_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`);

export const cacheService = {
  get(usn) {
    const stmt = db.prepare('SELECT * FROM student_cache WHERE UPPER(usn) = UPPER(?)');
    const row = stmt.get(usn.toUpperCase());
    if (row && row.data_json) {
      try {
        return {
          ...JSON.parse(row.data_json),
          _cachedAt: row.updated_at,
          _source: row.source
        };
      } catch (err) {
        console.error('Error parsing cached data:', err);
      }
    }
    return null;
  },

  set(usn, data, source = 'cache') {
    const stmt = db.prepare(`
      INSERT INTO student_cache (usn, student_name, college_name, branch_name, scheme, data_json, source, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(usn) DO UPDATE SET
        student_name = excluded.student_name,
        college_name = excluded.college_name,
        branch_name = excluded.branch_name,
        scheme = excluded.scheme,
        data_json = excluded.data_json,
        source = excluded.source,
        updated_at = CURRENT_TIMESTAMP
    `);
    
    stmt.run(
      usn.toUpperCase(),
      data.studentName || 'Student',
      data.collegeName || '',
      data.branchName || '',
      data.scheme || '',
      JSON.stringify(data),
      source
    );

    // Log query
    try {
      const logStmt = db.prepare('INSERT INTO query_logs (usn, source) VALUES (?, ?)');
      logStmt.run(usn.toUpperCase(), source);
    } catch {}
  },

  delete(usn) {
    const stmt = db.prepare('DELETE FROM student_cache WHERE UPPER(usn) = UPPER(?)');
    stmt.run(usn.toUpperCase());
  }
};

export default db;
