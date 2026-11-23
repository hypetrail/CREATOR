import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync, existsSync} from 'node:fs';

const migration = readFileSync(new URL('../drizzle/0013_t1_gallery.sql', import.meta.url), 'utf8');
function database(photos) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE rental_models (id TEXT PRIMARY KEY, photos TEXT)');
  db.prepare('INSERT INTO rental_models VALUES (?, ?)').run('t1', JSON.stringify(photos));
  db.prepare('INSERT INTO rental_models VALUES (?, ?)').run('other', '["/fleet/other.png"]');
  return db;
}
const photos = db => JSON.parse(db.prepare("SELECT photos FROM rental_models WHERE id='t1'").get().photos);

test('T1 gallery adds four existing image assets while retaining the cover and custom photos', () => {
  const db = database(['/fleet/t1/manual.png', '/fleet/custom.png']);
  try {
    db.exec(migration);
    const result = photos(db);
    assert.deepEqual(result.slice(0, 2), ['/fleet/t1/manual.png', '/fleet/custom.png']);
    assert.equal(result.length, 6);
    for (const url of result.slice(2)) assert.ok(existsSync(new URL('../public' + url, import.meta.url)));
    assert.equal(db.prepare("SELECT photos FROM rental_models WHERE id='other'").get().photos, '["/fleet/other.png"]');
    db.exec(migration);
    assert.deepEqual(photos(db), result);
  } finally { db.close(); }
});

test('T1 gallery avoids duplicate images and honors the ten-photo limit', () => {
  const existing = ['/fleet/t1/frente.png', ...Array.from({length: 8}, (_, i) => `/fleet/custom-${i}.png`)];
  const db = database(existing);
  try {
    db.exec(migration);
    assert.equal(photos(db).length, 10);
    assert.deepEqual(photos(db).slice(0, 9), existing);
    assert.equal(photos(db).filter(url => url === '/fleet/t1/frente.png').length, 1);
  } finally { db.close(); }
});

test('Removing the old T1 cover keeps the new angles in order and other models unchanged', () => {
  const db = database(['/fleet/t1/manual.png']);
  const removal = readFileSync(new URL('../drizzle/0014_t1_remove_old_cover.sql', import.meta.url), 'utf8');
  try {
    db.exec(migration);
    db.exec(removal);
    const expected = ['lateral-esquerda', 'lateral-direita', 'frente', 'traseira'].map(name => `/fleet/t1/${name}.png`);
    assert.deepEqual(photos(db), expected);
    db.exec(removal);
    assert.deepEqual(photos(db), expected);
    assert.equal(db.prepare("SELECT photos FROM rental_models WHERE id='other'").get().photos, '["/fleet/other.png"]');
  } finally { db.close(); }
});
