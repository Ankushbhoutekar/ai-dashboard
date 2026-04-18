// Simple in-memory store for uploaded CSV data
// In production, replace with MongoDB/PostgreSQL
const store = new Map();

const dataStore = {
  set(sessionId, data) {
    store.set(sessionId, {
      ...data,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours TTL
    });
  },
  get(sessionId) {
    const item = store.get(sessionId);
    if (!item) return null;
    if (new Date() > item.expiresAt) {
      store.delete(sessionId);
      return null;
    }
    return item;
  },
  delete(sessionId) {
    store.delete(sessionId);
  },
  list() {
    const sessions = [];
    for (const [id, data] of store.entries()) {
      if (new Date() <= data.expiresAt) {
        sessions.push({ id, fileName: data.fileName, rowCount: data.rows?.length, columns: data.columns, createdAt: data.createdAt });
      }
    }
    return sessions;
  }
};

// Cleanup expired sessions every 30 mins
setInterval(() => {
  for (const [id, data] of store.entries()) {
    if (new Date() > data.expiresAt) store.delete(id);
  }
}, 30 * 60 * 1000);

module.exports = dataStore;
