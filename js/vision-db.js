/* my hidup gweh: IndexedDB helper untuk Vision Gweh images */
(function () {
  'use strict';
  const MH = (window.MH = window.MH || {});
  const DB_NAME = 'my-hidup-gweh-vision';
  const DB_VERSION = 1;
  const STORE = 'images';

  let _db = null;

  function openDB() {
    return new Promise(function (resolve, reject) {
      if (_db) { resolve(_db); return; }
      if (!window.indexedDB) { reject(new Error('IndexedDB tidak tersedia')); return; }
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('boardId', 'boardId', { unique: false });
        }
      };
      req.onsuccess = function (e) { _db = e.target.result; resolve(_db); };
      req.onerror = function (e) { reject(e.target.error); };
    });
  }

  MH.visionDB = {
    saveImage: function (boardId, dataURL, name) {
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          const id = MH.uid('vimg');
          const record = { id: id, boardId: boardId, dataURL: dataURL, name: name || id, createdAt: new Date().toISOString() };
          const tx = db.transaction([STORE], 'readwrite');
          const req = tx.objectStore(STORE).put(record);
          req.onsuccess = function () { resolve({ id: id, dataURL: dataURL }); };
          req.onerror = function (e) { reject(e.target.error); };
        });
      });
    },

    getImage: function (id) {
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          const tx = db.transaction([STORE], 'readonly');
          const req = tx.objectStore(STORE).get(id);
          req.onsuccess = function (e) { resolve(e.target.result || null); };
          req.onerror = function (e) { reject(e.target.error); };
        });
      });
    },

    getImages: function (boardId) {
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          const tx = db.transaction([STORE], 'readonly');
          const idx = tx.objectStore(STORE).index('boardId');
          const req = idx.getAll(boardId);
          req.onsuccess = function (e) { resolve(e.target.result || []); };
          req.onerror = function (e) { reject(e.target.error); };
        });
      }).catch(function () { return []; });
    },

    deleteImage: function (id) {
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          const tx = db.transaction([STORE], 'readwrite');
          const req = tx.objectStore(STORE).delete(id);
          req.onsuccess = function () { resolve(); };
          req.onerror = function (e) { reject(e.target.error); };
        });
      });
    },

    deleteBoardImages: function (boardId) {
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          const tx = db.transaction([STORE], 'readwrite');
          const idx = tx.objectStore(STORE).index('boardId');
          const req = idx.getAllKeys(boardId);
          req.onsuccess = function (e) {
            const keys = e.target.result || [];
            if (!keys.length) { resolve(); return; }
            const store = tx.objectStore(STORE);
            let n = keys.length;
            keys.forEach(function (k) {
              const r = store.delete(k);
              r.onsuccess = function () { n--; if (n === 0) resolve(); };
              r.onerror = function (err) { reject(err.target.error); };
            });
          };
          req.onerror = function (e) { reject(e.target.error); };
        });
      });
    }
  };
})();
