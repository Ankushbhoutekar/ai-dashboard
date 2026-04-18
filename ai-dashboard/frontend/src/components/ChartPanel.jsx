import React, { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, BarChart2, PieChart as PieIcon, Activity, AreaChart as AreaIcon, Sparkles, Copy, Check } from 'lucide-react';

const COLORS = ['#0caade', '#36c3f7', '#fb923c', '#a78bfa', '#34d399', '#f472b6', '#fbbf24', '#60a5fa'];

const CHART_TYPES = [
  { type: 'bar', icon: BarChart2, label: 'Bar' },
  { type: 'line', icon: Activity, label: 'Line' },
  { type: 'area', icon: AreaIcon, label: 'Area' },
  { type: 'pie', icon: PieIcon, label: 'Pie' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-xl px-4 py-3 shadow-2xl border border-white/10">
      <p className="text-xs text-white/50 font-body mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-display font-semibold" style={{ color: p.color || '#0caade' }}>
          {typeof p.value === 'number' ? p.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : p.value}
        </p>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const pct = ((item.value / payload[0]?.payload?.total) * 100 || 0).toFixed(1);
  return (
    <div className="glass-card rounded-xl px-4 py-3 shadow-2xl border border-white/10">
      <p className="text-xs text-white/50 font-body mb-1">{item.name}</p>
      <p className="text-sm font-display font-semibold text-white">
        {item.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </p>
    </div>
  );
};

function MetricCard({ label, value, trend }) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-white/40';
  return (
    <div className="glass-card rounded-xl p-4 flex flex-col gap-1.5 border border-white/[0.06]">
      <p className="text-xs text-white/40 font-body uppercase tracking-wider">{label}</p>
      <div className="flex items-end justify-between gap-2">
        <p className="text-lg font-display font-bold text-white leading-none">{value}</p>
        <TrendIcon className={`w-4 h-4 ${trendColor} flex-shrink-0`} />
      </div>
    </div>
  );
}

export default function ChartPanel({ result }) {
  const [chartType, setChartType] = useState(result.chartType || 'bar');
  const [copied, setCopied] = useState(false);

  const { chartData, chartTitle, insight, keyMetrics } = result;

  // Add total for pie percentage calc
  const total = chartData.reduce((s, d) => s + (d.value || 0), 0);
  const pieData = chartData.map(d => ({ ...d, total }));

  const copyInsight = () => {
    navigator.clipboard.writeText(insight);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 5, right: 20, left: 0, bottom: 5 }
    };

    const axisStyle = { fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'DM Sans' };
    const gridStyle = { stroke: 'rgba(255,255,255,0.04)', strokeDasharray: '3 3' };

    switch (chartType) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridStyle} />
            <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={60} tickFormatter={v => v.toLocaleString()} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="value" stroke="#0caade" strokeWidth={2.5} dot={{ fill: '#0caade', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#36c3f7' }} />
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0caade" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0caade" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid {...gridStyle} />
            <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={60} tickFormatter={v => v.toLocaleString()} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="value" stroke="#0caade" strokeWidth={2.5} fill="url(#areaGrad)" dot={false} activeDot={{ r: 5, fill: '#36c3f7' }} />
          </AreaChart>
        );

      case 'pie':
        return (
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="70%" innerRadius="35%" paddingAngle={3} stroke="none">
              {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip content={<PieTooltip />} />
            <Legend wrapperStyle={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontFamily: 'DM Sans' }} />
          </PieChart>
        );

      default: // bar
        return (
          <BarChart {...commonProps} barCategoryGap="30%">
            <CartesianGrid {...gridStyle} />
            <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={60} tickFormatter={v => v.toLocaleString()} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.9} />)}
            </Bar>
          </BarChart>
        );
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-white/[0.07] chart-wrapper glow-blue">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="font-display font-semibold text-white/90 text-base">{chartTitle}</h3>
          <p className="text-xs text-white/35 font-body mt-0.5">{chartData.length} data points</p>
        </div>
        {/* Chart type switcher */}
        <div className="flex items-center gap-1 bg-white/[0.04] rounded-lg p-1">
          {CHART_TYPES.map(({ type, icon: Icon, label }) => (
            <button
              key={type}
              onClick={() => setChartType(type)}
              title={label}
              className={`p-1.5 rounded-md transition-all duration-150 ${
                chartType === type
                  ? 'bg-brand-600/80 text-white shadow-md'
                  : 'text-white/30 hover:text-white/60 hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      {/* Key metrics */}
      {keyMetrics?.length > 0 && (
        <div className={`px-6 pt-4 grid gap-3 grid-cols-2 sm:grid-cols-${Math.min(keyMetrics.length, 4)}`}>
          {keyMetrics.map((m, i) => <MetricCard key={i} {...m} />)}
        </div>
      )}

      {/* Chart */}
      <div className="px-6 pt-4 pb-2" style={{ height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>

      {/* AI Insight */}
      <div className="mx-6 mb-6 mt-3 p-4 rounded-xl bg-brand-500/[0.07] border border-brand-500/20">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-brand-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            </div>
            <div>
              <p className="text-[10px] text-brand-400/70 font-mono uppercase tracking-widest mb-1">AI Insight</p>
              <p className="text-sm text-white/70 font-body leading-relaxed">{insight}</p>
            </div>
          </div>
          <button
            onClick={copyInsight}
            className="flex-shrink-0 p-1.5 rounded-lg text-white/25 hover:text-white/60 hover:bg-white/5 transition-all"
            title="Copy insight"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
