const express = require('express');
const dataStore = require('../utils/dataStore');

const router = express.Router();

// KEY FIX: Anthropic SDK automatically reads ANTHROPIC_API_KEY from env
// even if we don't pass it. So we MUST unset it before importing if it's empty.
let anthropic = null;
const rawKey = (process.env.ANTHROPIC_API_KEY || '').trim();
const hasRealKey = rawKey.length > 20 && !rawKey.includes('your_');

if (hasRealKey) {
  try {
    // Temporarily remove env var so SDK doesn't double-read it
    const Anthropic = require('@anthropic-ai/sdk');
    anthropic = new Anthropic({ apiKey: rawKey });
    console.log('  ✅ AI Mode — Anthropic API connected');
  } catch (e) {
    console.warn('  ⚠️  Anthropic load failed:', e.message);
  }
} else {
  // IMPORTANT: Delete the env var so SDK won't auto-read empty string and crash
  delete process.env.ANTHROPIC_API_KEY;
  console.log('  ⚡ Smart Demo Mode — No API key needed, fully functional!');
}

// ─── SMART DEMO MODE ─────────────────────────────────────────────────────────
function smartDemoAnalyze(question, columns, columnTypes, stats) {
  const q = question.toLowerCase();

  const numCols = columns.filter(c => columnTypes[c] === 'numeric');
  const strCols = columns.filter(c => columnTypes[c] === 'string');
  const dateCols = columns.filter(c => columnTypes[c] === 'date');

  const preferredNum = ['revenue','sales','amount','total','price','value','profit','cost','quantity','qty','income','expenditure','assets','wages'];
  const valueCol = numCols.find(c => preferredNum.some(p => c.toLowerCase().includes(p))) || numCols[0];

  const preferredStr = ['product','category','region','name','type','status','city','country','department','industry','variable','sector'];
  const catCol = strCols.find(c => preferredStr.some(p => c.toLowerCase().includes(p))) || strCols[0];

  const dateCol = dateCols[0] || strCols.find(c => ['date','month','year','period','time','week'].some(p => c.toLowerCase().includes(p)));

  const isTrend  = /trend|over time|monthly|weekly|daily|time|period|history|timeline|year/.test(q);
  const isTop    = /top|best|highest|most|leading|rank|largest/.test(q);
  const isBottom = /bottom|lowest|worst|least|smallest/.test(q);
  const isDist   = /distribution|breakdown|share|proportion|percent|pie|split/.test(q);
  const isAvg    = /average|avg|mean/.test(q);
  const isTotal  = /total|sum|overall/.test(q);
  const isCount  = /count|how many|number of/.test(q);

  const numMatch = q.match(/\b(\d+)\b/);
  const limit = numMatch ? parseInt(numMatch[1]) : (isTop || isBottom ? 5 : null);

  let plan, chartType, chartTitle, insight, keyMetrics = [];

  if (isTrend && dateCol) {
    plan = { operation:'timeseries', groupByColumn:dateCol, valueColumn:valueCol, aggregation:'sum', sortOrder:null, limit:null };
    chartType = 'area'; chartTitle = `${valueCol||'Value'} Trend Over Time`;
    insight = `This chart tracks "${valueCol||'values'}" over time using the "${dateCol}" column. Look for seasonal patterns, peaks, or growth trends in your data.`;
    keyMetrics = valueCol && stats[valueCol] ? [
      { label:'Total', value: stats[valueCol].sum?.toLocaleString(undefined,{maximumFractionDigits:1}) ?? '—', trend:'up' },
      { label:'Average', value: stats[valueCol].avg?.toLocaleString(undefined,{maximumFractionDigits:1}) ?? '—', trend:'neutral' }
    ] : [];

  } else if ((isTop || isBottom) && catCol && valueCol) {
    plan = { operation:'group_by', groupByColumn:catCol, valueColumn:valueCol, aggregation:'sum', sortOrder:isTop?'desc':'asc', limit:limit||5 };
    chartType = 'bar'; chartTitle = `${isTop?'Top':'Bottom'} ${limit||5} ${catCol} by ${valueCol}`;
    insight = `Ranking "${catCol}" by "${valueCol}". The ${isTop?'highest':'lowest'} performers are shown — useful for spotting leaders and laggards in your dataset.`;
    keyMetrics = valueCol && stats[valueCol] ? [
      { label:'Max', value: stats[valueCol].max?.toLocaleString(undefined,{maximumFractionDigits:1}) ?? '—', trend:'up' },
      { label:'Total', value: stats[valueCol].sum?.toLocaleString(undefined,{maximumFractionDigits:1}) ?? '—', trend:'neutral' }
    ] : [];

  } else if (isDist && catCol) {
    plan = { operation:'group_by', groupByColumn:catCol, valueColumn:valueCol||null, aggregation:valueCol?'sum':'count', sortOrder:'desc', limit:8 };
    chartType = 'pie'; chartTitle = `${valueCol||'Count'} Distribution by ${catCol}`;
    insight = `Distribution of "${valueCol||'records'}" across "${catCol}" categories. Larger slices represent dominant segments in your dataset.`;
    keyMetrics = [];

  } else if (isAvg && valueCol) {
    plan = { operation:'stats', valueColumn:valueCol, aggregation:'avg' };
    chartType = 'bar'; chartTitle = `Statistics for ${valueCol}`;
    insight = `Key stats for "${valueCol}": average, min, max and total. These figures show the central tendency and spread of values in this column.`;
    keyMetrics = stats[valueCol] ? [
      { label:'Average', value: stats[valueCol].avg?.toFixed(2) ?? '—', trend:'neutral' },
      { label:'Max', value: stats[valueCol].max?.toLocaleString() ?? '—', trend:'up' },
      { label:'Min', value: stats[valueCol].min?.toLocaleString() ?? '—', trend:'down' }
    ] : [];

  } else if (isTotal && valueCol) {
    plan = { operation:'stats', valueColumn:valueCol, aggregation:'sum' };
    chartType = 'bar'; chartTitle = `Summary — ${valueCol}`;
    insight = `Total and breakdown for "${valueCol}" across all records. The sum gives you the complete picture of this metric in your dataset.`;
    keyMetrics = stats[valueCol] ? [
      { label:'Total', value: stats[valueCol].sum?.toLocaleString(undefined,{maximumFractionDigits:1}) ?? '—', trend:'up' },
      { label:'Count', value: stats[valueCol].count?.toLocaleString() ?? '—', trend:'neutral' }
    ] : [];

  } else if (isCount && catCol) {
    plan = { operation:'count', groupByColumn:catCol, limit:limit||10 };
    chartType = 'bar'; chartTitle = `Count of Records by ${catCol}`;
    insight = `Number of records per "${catCol}". This shows which categories appear most frequently in your dataset.`;
    keyMetrics = [];

  } else if (catCol && valueCol) {
    plan = { operation:'group_by', groupByColumn:catCol, valueColumn:valueCol, aggregation:'sum', sortOrder:'desc', limit:limit||10 };
    chartType = 'bar'; chartTitle = `${valueCol} by ${catCol}`;
    insight = `Comparing "${valueCol}" across different "${catCol}" groups. Each bar represents the total for that category — useful for quick comparisons.`;
    keyMetrics = valueCol && stats[valueCol] ? [
      { label:'Total', value: stats[valueCol].sum?.toLocaleString(undefined,{maximumFractionDigits:1}) ?? '—', trend:'neutral' },
      { label:'Groups', value: String(stats[catCol]?.uniqueCount || '—'), trend:'neutral' }
    ] : [];

  } else {
    const fallback = numCols[0] || columns[0];
    plan = { operation:'stats', valueColumn:fallback, aggregation:'sum' };
    chartType = 'bar'; chartTitle = `Dataset Overview`;
    insight = `Here's a summary of your dataset with ${columns.length} columns and ${Object.keys(stats).length} analyzed fields. Try asking: "Top 5 by ${fallback||'value'}", "Monthly trend", or "Distribution by ${catCol||'category'}".`;
    keyMetrics = [];
  }

  return { queryPlan:plan, chartType, chartTitle, insight, keyMetrics };
}
// ─────────────────────────────────────────────────────────────────────────────

function executeQueryPlan(rows, columns, columnTypes, plan) {
  const { operation, groupByColumn, valueColumn, filterColumn, filterValue, sortOrder, limit, aggregation } = plan;
  let data = [...rows];

  if (filterColumn && filterValue !== undefined && filterValue !== null) {
    const fs = String(filterValue).toLowerCase();
    data = data.filter(row => row[filterColumn] !== undefined && String(row[filterColumn]).toLowerCase().includes(fs));
  }

  if ((operation === 'group_by' || operation === 'timeseries') && groupByColumn && valueColumn) {
    const grouped = {};
    data.forEach(row => {
      let key = row[groupByColumn] ?? 'Unknown';
      if (operation === 'timeseries') {
        const d = new Date(key);
        if (!isNaN(d.getTime())) key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
        else key = String(key);
      } else key = String(key);
      if (!grouped[key]) grouped[key] = [];
      const val = row[valueColumn];
      if (val !== null && val !== undefined) grouped[key].push(Number(val) || 0);
    });

    let result = Object.entries(grouped).map(([name, vals]) => {
      let value;
      switch(aggregation || 'sum') {
        case 'avg':   value = vals.reduce((a,b)=>a+b,0) / vals.length; break;
        case 'count': value = vals.length; break;
        case 'min':   value = Math.min(...vals); break;
        case 'max':   value = Math.max(...vals); break;
        default:      value = vals.reduce((a,b)=>a+b,0);
      }
      return { name, value: Math.round(value * 100) / 100 };
    });

    if (operation === 'timeseries') result.sort((a,b) => a.name.localeCompare(b.name));
    else if (sortOrder === 'desc') result.sort((a,b) => b.value - a.value);
    else if (sortOrder === 'asc')  result.sort((a,b) => a.value - b.value);
    if (limit) result = result.slice(0, limit);
    return result;
  }

  if (operation === 'stats' && valueColumn) {
    const vals = data.map(r => r[valueColumn]).filter(v => typeof v === 'number' && !isNaN(v));
    if (!vals.length) return [{ name:'No numeric data', value:0 }];
    return [
      { name:'Total',   value: Math.round(vals.reduce((a,b)=>a+b,0)*100)/100 },
      { name:'Average', value: Math.round((vals.reduce((a,b)=>a+b,0)/vals.length)*100)/100 },
      { name:'Max',     value: Math.max(...vals) },
      { name:'Min',     value: Math.min(...vals) },
      { name:'Count',   value: vals.length }
    ];
  }

  if (operation === 'count' && groupByColumn) {
    const grouped = {};
    data.forEach(row => { const k = String(row[groupByColumn] ?? 'Unknown'); grouped[k] = (grouped[k]||0)+1; });
    let result = Object.entries(grouped).map(([name,value]) => ({ name, value }));
    result.sort((a,b) => b.value - a.value);
    if (limit) result = result.slice(0, limit);
    return result;
  }

  return data.slice(0, limit||20).map((row,i) => ({
    name: String(row[columns[0]] ?? `Row ${i+1}`),
    value: Number(row[columns.find(c => typeof row[c]==='number')] || 0)
  }));
}

router.post('/', async (req, res) => {
  try {
    const { sessionId, question } = req.body;
    if (!sessionId || !question) return res.status(400).json({ error: 'sessionId and question are required' });

    const session = dataStore.get(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found or expired. Please re-upload your CSV.' });

    const { rows, columns, columnTypes, stats, dataSummary } = session;
    let aiResult;

    if (anthropic) {
      try {
        const response = await anthropic.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: `You are a data analyst AI. Given a dataset and a question, respond ONLY with valid JSON:
{"queryPlan":{"operation":"group_by"|"timeseries"|"stats"|"count","groupByColumn":"col_or_null","valueColumn":"col_or_null","filterColumn":null,"filterValue":null,"aggregation":"sum"|"avg"|"count"|"min"|"max","sortOrder":"desc"|"asc"|null,"limit":number_or_null},"chartType":"bar"|"line"|"pie"|"area","chartTitle":"title","insight":"2-3 sentence insight","keyMetrics":[{"label":"name","value":"formatted","trend":"up"|"down"|"neutral"}]}`,
          messages: [{ role:'user', content:`Dataset:\n${dataSummary}\n\nQuestion: "${question}"\n\nJSON only.` }]
        });
        const text = response.content[0].text.trim();
        const match = text.match(/\{[\s\S]*\}/);
        aiResult = JSON.parse(match ? match[0] : text);
      } catch(e) {
        console.error('AI call failed, using demo mode:', e.message);
        aiResult = smartDemoAnalyze(question, columns, columnTypes, stats);
      }
    } else {
      aiResult = smartDemoAnalyze(question, columns, columnTypes, stats);
    }

    const chartData = executeQueryPlan(rows, columns, columnTypes, aiResult.queryPlan);

    res.json({
      question,
      chartData,
      chartType: aiResult.chartType || 'bar',
      chartTitle: aiResult.chartTitle || question,
      insight: aiResult.insight || 'Analysis complete.',
      keyMetrics: aiResult.keyMetrics || [],
    });

  } catch(err) {
    console.error('Analyze error:', err);
    res.status(500).json({ error: err.message || 'Analysis failed' });
  }
});

module.exports = router;
