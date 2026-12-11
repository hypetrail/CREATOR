import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const migration = readFileSync(new URL('../drizzle/0015_official_whatsapp.sql', import.meta.url), 'utf8');

test('official WhatsApp migration updates only the current default and preserves history', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`
      CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE reservations (id TEXT PRIMARY KEY, terms_snapshot TEXT NOT NULL);
    `);
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('whatsapp', '5519971064671');
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('custom_whatsapp', '5519988887777');
    db.prepare('INSERT INTO reservations (id, terms_snapshot) VALUES (?, ?)').run('historic', '{"whatsapp":"5519971064671"}');

    db.exec(migration);

    assert.equal(db.prepare("SELECT value FROM settings WHERE key='whatsapp'").get().value, '5519971064271');
    assert.equal(db.prepare("SELECT value FROM settings WHERE key='custom_whatsapp'").get().value, '5519988887777');
    assert.equal(db.prepare("SELECT terms_snapshot FROM reservations WHERE id='historic'").get().terms_snapshot, '{"whatsapp":"5519971064671"}');
  } finally {
    db.close();
  }
});

test('official WhatsApp migration leaves a customized store number untouched', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('whatsapp', '5519988887777');
    db.exec(migration);
    assert.equal(db.prepare("SELECT value FROM settings WHERE key='whatsapp'").get().value, '5519988887777');
  } finally {
    db.close();
  }
});
