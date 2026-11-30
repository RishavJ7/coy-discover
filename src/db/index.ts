import fs from 'fs';
import path from 'path';
import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import { LOGGED_IN_USER_ID, LOGGED_IN_USER, MOCK_PROFILES, PRE_SEEDED_INCOMING_LIKER_IDS } from './seedData';
import { UserProfile, MatchProfile, SwipeAction } from '../types';

const DB_FILE_PATH = path.join(process.cwd(), 'coy.db');

let dbInstance: SqlJsDatabase | null = null;
let initPromise: Promise<SqlJsDatabase> | null = null;

function saveDatabaseToFile(db: SqlJsDatabase) {
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_FILE_PATH, buffer);
  } catch (err) {
    console.error('Failed to persist SQLite database to disk:', err);
  }
}

export async function getDb(): Promise<SqlJsDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const SQL = await initSqlJs();
    let db: SqlJsDatabase;

    if (fs.existsSync(DB_FILE_PATH)) {
      try {
        const fileBuffer = fs.readFileSync(DB_FILE_PATH);
        db = new SQL.Database(fileBuffer);
      } catch (e) {
        console.warn('Could not load existing coy.db, initializing fresh database:', e);
        db = new SQL.Database();
      }
    } else {
      db = new SQL.Database();
    }

    // Initialize Schema
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        photo_url TEXT NOT NULL,
        bio TEXT NOT NULL,
        location TEXT NOT NULL,
        interests TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS swipes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        target_user_id TEXT NOT NULL,
        action TEXT NOT NULL CHECK(action IN ('like', 'pass')),
        created_at TEXT NOT NULL,
        UNIQUE(user_id, target_user_id)
      );

      CREATE TABLE IF NOT EXISTS matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user1_id TEXT NOT NULL,
        user2_id TEXT NOT NULL,
        matched_at TEXT NOT NULL,
        UNIQUE(user1_id, user2_id)
      );
    `);

    // Check if seeded
    const userCountResult = db.exec('SELECT COUNT(*) as count FROM users');
    const count = (userCountResult[0]?.values[0]?.[0] as number) || 0;

    if (count === 0) {
      seedDatabase(db);
    }

    dbInstance = db;
    return db;
  })();

  return initPromise;
}

export function seedDatabase(db: SqlJsDatabase) {
  const now = new Date().toISOString();

  // Insert logged-in user
  db.run(
    `INSERT OR REPLACE INTO users (id, name, age, photo_url, bio, location, interests, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      LOGGED_IN_USER.id,
      LOGGED_IN_USER.name,
      LOGGED_IN_USER.age,
      LOGGED_IN_USER.photoUrl,
      LOGGED_IN_USER.bio,
      LOGGED_IN_USER.location,
      JSON.stringify(LOGGED_IN_USER.interests),
      now,
    ]
  );

  // Insert mock profiles
  for (const profile of MOCK_PROFILES) {
    db.run(
      `INSERT OR REPLACE INTO users (id, name, age, photo_url, bio, location, interests, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        profile.id,
        profile.name,
        profile.age,
        profile.photoUrl,
        profile.bio,
        profile.location,
        JSON.stringify(profile.interests),
        now,
      ]
    );
  }

  // Pre-seed incoming likes directed at user_me
  for (const likerId of PRE_SEEDED_INCOMING_LIKER_IDS) {
    db.run(
      `INSERT OR IGNORE INTO swipes (user_id, target_user_id, action, created_at)
       VALUES (?, ?, 'like', ?)`,
      [likerId, LOGGED_IN_USER_ID, now]
    );
  }

  saveDatabaseToFile(db);
}

export async function resetDatabase() {
  const db = await getDb();
  const now = new Date().toISOString();

  // Clear all swipes made by user_me
  db.run(`DELETE FROM swipes WHERE user_id = ?`, [LOGGED_IN_USER_ID]);

  // Clear all matches involving user_me
  db.run(`DELETE FROM matches WHERE user1_id = ? OR user2_id = ?`, [
    LOGGED_IN_USER_ID,
    LOGGED_IN_USER_ID,
  ]);

  // Restore pre-seeded incoming likes to user_me
  for (const likerId of PRE_SEEDED_INCOMING_LIKER_IDS) {
    db.run(
      `INSERT OR IGNORE INTO swipes (user_id, target_user_id, action, created_at)
       VALUES (?, ?, 'like', ?)`,
      [likerId, LOGGED_IN_USER_ID, now]
    );
  }

  saveDatabaseToFile(db);
}

export async function getFeed(userId: string = LOGGED_IN_USER_ID): Promise<UserProfile[]> {
  const db = await getDb();

  // Return profiles user has NOT yet swiped on, excluding user themselves
  // Strict Privacy: Only return public user profile attributes
  const stmt = db.prepare(`
    SELECT id, name, age, photo_url, bio, location, interests
    FROM users
    WHERE id != :userId
      AND id NOT IN (
        SELECT target_user_id FROM swipes WHERE user_id = :userId
      )
    ORDER BY rowid ASC
  `);

  stmt.bind({ ':userId': userId });

  const profiles: UserProfile[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as {
      id: string;
      name: string;
      age: number;
      photo_url: string;
      bio: string;
      location: string;
      interests: string;
    };

    profiles.push({
      id: row.id,
      name: row.name,
      age: row.age,
      photoUrl: row.photo_url,
      bio: row.bio,
      location: row.location,
      interests: JSON.parse(row.interests || '[]'),
    });
  }
  stmt.free();

  return profiles;
}

export async function getUser(userId: string): Promise<UserProfile | null> {
  const db = await getDb();
  const stmt = db.prepare(`
    SELECT id, name, age, photo_url, bio, location, interests
    FROM users
    WHERE id = :id
  `);
  stmt.bind({ ':id': userId });

  if (stmt.step()) {
    const row = stmt.getAsObject() as {
      id: string;
      name: string;
      age: number;
      photo_url: string;
      bio: string;
      location: string;
      interests: string;
    };
    stmt.free();
    return {
      id: row.id,
      name: row.name,
      age: row.age,
      photoUrl: row.photo_url,
      bio: row.bio,
      location: row.location,
      interests: JSON.parse(row.interests || '[]'),
    };
  }
  stmt.free();
  return null;
}

export async function hasAlreadySwiped(userId: string, targetUserId: string): Promise<boolean> {
  const db = await getDb();
  const stmt = db.prepare(`
    SELECT 1 FROM swipes WHERE user_id = :userId AND target_user_id = :targetUserId
  `);
  stmt.bind({ ':userId': userId, ':targetUserId': targetUserId });
  const hasSwiped = stmt.step();
  stmt.free();
  return hasSwiped;
}

export async function recordSwipe(
  userId: string,
  targetUserId: string,
  action: SwipeAction
): Promise<{ matched: boolean; match?: MatchProfile }> {
  const db = await getDb();
  const now = new Date().toISOString();

  // Insert swipe
  db.run(
    `INSERT INTO swipes (user_id, target_user_id, action, created_at)
     VALUES (?, ?, ?, ?)`,
    [userId, targetUserId, action, now]
  );

  // If action is pass, no match is possible
  if (action === 'pass') {
    saveDatabaseToFile(db);
    return { matched: false };
  }

  // DOUBLE-BLIND PRIVACY CHECK:
  // Check strictly server-side if targetUserId has already liked userId
  const checkStmt = db.prepare(`
    SELECT 1 FROM swipes
    WHERE user_id = :targetUserId
      AND target_user_id = :userId
      AND action = 'like'
  `);
  checkStmt.bind({ ':targetUserId': targetUserId, ':userId': userId });
  const hasTargetLiked = checkStmt.step();
  checkStmt.free();

  if (hasTargetLiked) {
    // Deterministic ordering for unique constraint
    const [u1, u2] = userId < targetUserId ? [userId, targetUserId] : [targetUserId, userId];

    db.run(
      `INSERT OR IGNORE INTO matches (user1_id, user2_id, matched_at)
       VALUES (?, ?, ?)`,
      [u1, u2, now]
    );

    saveDatabaseToFile(db);

    const targetProfile = await getUser(targetUserId);
    if (!targetProfile) {
      return { matched: true };
    }

    return {
      matched: true,
      match: {
        ...targetProfile,
        matchedAt: now,
      },
    };
  }

  saveDatabaseToFile(db);
  return { matched: false };
}

export async function getMatches(userId: string = LOGGED_IN_USER_ID): Promise<MatchProfile[]> {
  const db = await getDb();

  const stmt = db.prepare(`
    SELECT 
      m.matched_at,
      u.id, u.name, u.age, u.photo_url, u.bio, u.location, u.interests
    FROM matches m
    JOIN users u ON (
      CASE 
        WHEN m.user1_id = :userId THEN m.user2_id 
        ELSE m.user1_id 
      END = u.id
    )
    WHERE m.user1_id = :userId OR m.user2_id = :userId
    ORDER BY m.matched_at DESC
  `);

  stmt.bind({ ':userId': userId });

  const matches: MatchProfile[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as {
      matched_at: string;
      id: string;
      name: string;
      age: number;
      photo_url: string;
      bio: string;
      location: string;
      interests: string;
    };

    matches.push({
      id: row.id,
      name: row.name,
      age: row.age,
      photoUrl: row.photo_url,
      bio: row.bio,
      location: row.location,
      interests: JSON.parse(row.interests || '[]'),
      matchedAt: row.matched_at,
    });
  }
  stmt.free();

  return matches;
}
