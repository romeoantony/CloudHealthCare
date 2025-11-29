import React from 'react';
import './TelemetryChart.css';

function Sparkline({ values = [], color = '#2563eb', height = 48, strokeWidth = 2 }) {
  const w = Math.max(120, Math.min(720, values.length * 6));
  if (!values || values.length === 0) {
    return (
      <div className="sparkline empty-sparkline" style={{ height }}>
        <div className="empty-msg">No data</div>
      </div>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max === min ? 1 : max - min;

  const n = values.length;
  const stepX = w / Math.max(1, n - 1);
  const points = values.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / range) * (height - strokeWidth * 2) - strokeWidth;
    return { x, y };
  });

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = points[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} Q ${prev.x},${prev.y} ${cx},${(prev.y + p.y) / 2} T ${p.x},${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x},${height} L 0,${height} Z`;

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${w} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Telemetry sparkline"
    >
      <defs>
        <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.16" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      <path d={areaD} fill="url(#g)" stroke="none" />
      <path d={pathD} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function TelemetryChart({ patientName, telemetry, compact = true }) {
  const items = (telemetry || []).slice(0, compact ? 40 : 200);
  if (!items || items.length === 0) {
    return (
      <div className={`telemetry-chart ${compact ? 'small' : 'large'}`}>
        <div className="chart-meta">No telemetry for {patientName ?? 'patient'}</div>
      </div>
    );
  }

  const ordered = [...items].reverse();

  const heart = ordered.map(t => (typeof t.heartRate === 'number' ? t.heartRate : NaN)).filter(v => !Number.isNaN(v));
  const spo2 = ordered.map(t => (typeof t.spO2 === 'number' ? t.spO2 : NaN)).filter(v => !Number.isNaN(v));
  const temp = ordered.map(t => (typeof t.temperature === 'number' ? Number(t.temperature.toFixed(1)) : NaN)).filter(v => !Number.isNaN(v));

  const latest = ordered[ordered.length - 1];

  if (compact) {
    return (
      <div className="telemetry-chart small">
        <div className="chart-header-compact">
          <div className="chart-title-compact">{patientName}</div>
          <div className="chart-latest">
            {heart.length ? `${heart[heart.length - 1]} bpm` : '—'} • {spo2.length ? `${spo2[spo2.length - 1]}%` : '—'} • {temp.length ? `${temp[temp.length - 1]}°C` : '—'}
          </div>
        </div>

        <div className="mini-charts">
          <div className="mini-card">
            <div className="mini-label">HR</div>
            <Sparkline values={heart} color="#ef4444" />
          </div>
          <div className="mini-card">
            <div className="mini-label">SpO₂</div>
            <Sparkline values={spo2} color="#10b981" />
          </div>
          <div className="mini-card">
            <div className="mini-label">Temp</div>
            <Sparkline values={temp} color="#2563eb" />
          </div>
        </div>

        <div className="chart-footer-compact">Latest: {new Date(latest.timestamp).toLocaleTimeString()}</div>
      </div>
    );
  }

  // Expanded view: larger charts stacked vertically for detail
  return (
    <div className="telemetry-chart large">
      <div className="chart-meta">Showing {ordered.length} samples for {patientName}</div>

      <div className="chart-card-large">
        <div className="chart-card-header"><div>Heart Rate</div><div className="chart-card-value">{heart.length ? `${heart[heart.length - 1]} bpm` : '—'}</div></div>
        <Sparkline values={heart} color="#ef4444" height={96} />
      </div>

      <div className="chart-card-large">
        <div className="chart-card-header"><div>SpO₂</div><div className="chart-card-value">{spo2.length ? `${spo2[spo2.length - 1]}%` : '—'}</div></div>
        <Sparkline values={spo2} color="#10b981" height={96} />
      </div>

      <div className="chart-card-large">
        <div className="chart-card-header"><div>Temperature</div><div className="chart-card-value">{temp.length ? `${temp[temp.length - 1]}°C` : '—'}</div></div>
        <Sparkline values={temp} color="#2563eb" height={96} />
      </div>

      <div className="chart-footer-compact">Latest: {new Date(latest.timestamp).toLocaleString()}</div>
    </div>
  );
}
