const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { parseCSV, buildDataSummary } = require('../utils/csvProcessor');
const dataStore = require('../utils/dataStore');

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvText = req.file.buffer.toString('utf-8');
    const parsed = parseCSV(csvText);
    
    if (parsed.totalRows === 0) {
      return res.status(400).json({ error: 'CSV file is empty or has no data rows' });
    }

    const sessionId = uuidv4();
    const dataSummary = buildDataSummary(parsed);

    dataStore.set(sessionId, {
      fileName: req.file.originalname,
      ...parsed,
      dataSummary
    });

    res.json({
      sessionId,
      fileName: req.file.originalname,
      totalRows: parsed.totalRows,
      columns: parsed.columns,
      columnTypes: parsed.columnTypes,
      stats: parsed.stats,
      preview: parsed.rows.slice(0, 10)
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message || 'Failed to process CSV file' });
  }
});

// List active sessions
router.get('/sessions', (req, res) => {
  res.json(dataStore.list());
});

// Delete a session
router.delete('/sessions/:sessionId', (req, res) => {
  dataStore.delete(req.params.sessionId);
  res.json({ message: 'Session deleted' });
});

module.exports = router;
