import fs from "fs";
import path from "path";
import { createSeedDb } from "./seed";
import type { Db } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const TMP_PATH = path.join(DATA_DIR, "db.json.tmp");

/**
 * Ensures `data/db.json` exists, seeding it on first run (or if it was
 * deleted). Safe to call on every request.
 */
export function ensureSeeded(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    writeDb(createSeedDb());
  }
}

export function readDb(): Db {
  ensureSeeded();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Db;
}

/**
 * Atomic write: persist to a temp file first, then rename over the target so
 * a crash mid-write can never leave a corrupt database behind.
 */
export function writeDb(db: Db): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(TMP_PATH, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(TMP_PATH, DB_PATH);
}

/** Resets the database to its initial seed state (clears swipes & matches). */
export function resetDb(): Db {
  const fresh = createSeedDb();
  writeDb(fresh);
  return fresh;
}
