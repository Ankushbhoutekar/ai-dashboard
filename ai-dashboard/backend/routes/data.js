const express = require('express');
const dataStore = require('../utils/dataStore');

const router = express.Router();

// Get session info + preview
router.get('/:sessionId', (req, res) => {
  const session = dataStore.get(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Session not found or expired' });
  }
  res.json({
    fileName: session.fileName,
    totalRows: session.totalRows,
    columns: session.columns,
    columnTypes: session.columnTypes,
    stats: session.stats,
    preview: session.rows.slice(0, 50)
  });
});

// Get full data (paginated)
router.get('/:sessionId/rows', (req, res) => {
  const session = dataStore.get(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Session not found or expired' });
  }
  
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 100;
  const start = (page - 1) * pageSize;
  const rows = session.rows.slice(start, start + pageSize);
  
  res.json({
    rows,
    total: session.totalRows,
    page,
    pageSize,
    totalPages: Math.ceil(session.totalRows / pageSize)
  });
});

module.exports = router;
