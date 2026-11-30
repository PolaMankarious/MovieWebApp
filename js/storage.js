/* Centralized browser database for CineScope Phase 2. */
(function (global) {
  'use strict';

  const PREFIX = 'cinescope_';
  const TABLES = new Set(['users', 'movies', 'reviews']);

  function storageKey(table) {
    if (!TABLES.has(table)) throw new Error('Unknown table: ' + table);
    return PREFIX + table;
  }

  function getAll(table) {
    const raw = localStorage.getItem(storageKey(table));
    if (raw === null) return [];
    try {
      const records = JSON.parse(raw);
      return Array.isArray(records) ? records : [];
    } catch (_) {
      return [];
    }
  }

  function save(table, records) {
    localStorage.setItem(storageKey(table), JSON.stringify(records));
  }

  function getById(table, id) {
    const numericId = Number(id);
    if (!Number.isSafeInteger(numericId)) return null;
    return getAll(table).find(record => record.id === numericId) || null;
  }

  function nextId(table, records) {
    const counterKey = storageKey(table) + '_nextId';
    const stored = Number(localStorage.getItem(counterKey));
    const highest = records.reduce((max, record) => Math.max(max, Number(record.id) || 0), 0);
    const id = Number.isSafeInteger(stored) && stored > highest ? stored : highest + 1;
    if (!Number.isSafeInteger(id) || id < 1) throw new Error('Could not generate a valid record ID.');
    localStorage.setItem(counterKey, String(id + 1));
    return id;
  }

  function insert(table, record) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new TypeError('A record object is required.');
    }
    const records = getAll(table);
    const { id: ignoredId, ...fields } = record;
    const created = { ...fields, id: nextId(table, records) };
    records.push(created);
    save(table, records);
    return created;
  }

  function update(table, id, changes) {
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
      throw new TypeError('An update object is required.');
    }
    const records = getAll(table);
    const index = records.findIndex(record => record.id === Number(id));
    if (index < 0) return null;
    const { id: ignoredId, ...safeChanges } = changes;
    records[index] = { ...records[index], ...safeChanges };
    save(table, records);
    return records[index];
  }

  function remove(table, id) {
    const records = getAll(table);
    const remaining = records.filter(record => record.id !== Number(id));
    if (remaining.length === records.length) return false;
    save(table, remaining);
    return true;
  }

  function find(table, predicate) {
    if (typeof predicate !== 'function') throw new TypeError('find requires a predicate function.');
    return getAll(table).filter(predicate);
  }

  // Seed the shared movie catalog only on a fresh browser database.
  function initializeSharedMovies() {
    const movieKey = storageKey('movies');
    if (localStorage.getItem(movieKey) !== null) return;
    const shared = global.CINESCOPE_SHARED_MOVIES;
    if (!Array.isArray(shared)) return;

    const seen = new Set();
    const records = [];
    shared.forEach(row => {
      if (!row || !Number.isSafeInteger(row.id) || row.id < 1 || seen.has(row.id) ||
          typeof row.title !== 'string' || !row.title.trim()) return;
      seen.add(row.id);
      records.push({
        id: row.id,
        title: row.title.trim(),
        genre: String(row.genre || ''),
        releaseYear: Number(row.releaseYear) || 0,
        director: String(row.director || ''),
        description: String(row.description || ''),
        createdBy: Number(row.createdBy) || 0,
        poster: typeof row.poster === 'string' && /^data:image\/(?:jpeg|png|webp);base64,/.test(row.poster) ? row.poster : null
      });
    });

    try {
      save('movies', records);
      localStorage.setItem(movieKey + '_nextId', String(records.reduce((max, row) => Math.max(max, row.id), 0) + 1));
    } catch (error) {
      console.warn('Could not initialize the shared movie catalog:', error);
    }
  }

  initializeSharedMovies();
  global.CineStorage = Object.freeze({ getAll, getById, insert, update, remove, find });
})(window);
