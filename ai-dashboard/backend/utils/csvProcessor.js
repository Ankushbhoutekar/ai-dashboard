const Papa = require('papaparse');

function parseCSV(csvText) {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
    transformHeader: (h) => h.trim()
  });

  if (result.errors.length > 0) {
    const criticalErrors = result.errors.filter(e => e.type === 'Delimiter');
    if (criticalErrors.length > 0) {
      throw new Error('Failed to parse CSV: ' + criticalErrors[0].message);
    }
  }

  const rows = result.data;
  const columns = result.meta.fields || [];

  // Infer column types
  const columnTypes = {};
  columns.forEach(col => {
    const values = rows.map(r => r[col]).filter(v => v !== null && v !== undefined && v !== '');
    const numericCount = values.filter(v => typeof v === 'number' && !isNaN(v)).length;
    const dateCount = values.filter(v => typeof v === 'string' && !isNaN(Date.parse(v))).length;
    
    if (numericCount > values.length * 0.7) columnTypes[col] = 'numeric';
    else if (dateCount > values.length * 0.7) columnTypes[col] = 'date';
    else columnTypes[col] = 'string';
  });

  // Compute basic stats for numeric columns
  const stats = {};
  columns.forEach(col => {
    if (columnTypes[col] === 'numeric') {
      const vals = rows.map(r => r[col]).filter(v => typeof v === 'number' && !isNaN(v));
      if (vals.length > 0) {
        stats[col] = {
          min: Math.min(...vals),
          max: Math.max(...vals),
          avg: vals.reduce((a, b) => a + b, 0) / vals.length,
          sum: vals.reduce((a, b) => a + b, 0),
          count: vals.length
        };
      }
    } else {
      const vals = rows.map(r => r[col]).filter(Boolean);
      const unique = [...new Set(vals)];
      stats[col] = {
        uniqueCount: unique.length,
        topValues: unique.slice(0, 10)
      };
    }
  });

  return { rows, columns, columnTypes, stats, totalRows: rows.length };
}

function buildDataSummary(parsedData) {
  const { rows, columns, columnTypes, stats, totalRows } = parsedData;
  
  let summary = `Dataset Summary:\n`;
  summary += `- Total rows: ${totalRows}\n`;
  summary += `- Columns (${columns.length}): ${columns.join(', ')}\n\n`;
  summary += `Column Details:\n`;
  
  columns.forEach(col => {
    summary += `- "${col}" [${columnTypes[col]}]`;
    if (columnTypes[col] === 'numeric' && stats[col]) {
      summary += `: min=${stats[col].min?.toFixed(2)}, max=${stats[col].max?.toFixed(2)}, avg=${stats[col].avg?.toFixed(2)}, sum=${stats[col].sum?.toFixed(2)}`;
    } else if (stats[col]) {
      summary += `: ${stats[col].uniqueCount} unique values`;
      if (stats[col].topValues?.length) {
        summary += ` (e.g. ${stats[col].topValues.slice(0, 5).join(', ')})`;
      }
    }
    summary += '\n';
  });

  // Include sample rows
  const sample = rows.slice(0, 5);
  summary += `\nFirst 5 rows sample:\n${JSON.stringify(sample, null, 2)}`;
  
  return summary;
}

module.exports = { parseCSV, buildDataSummary };
