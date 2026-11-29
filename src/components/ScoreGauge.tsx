import React from 'react';

interface ScoreGaugeProps {
  label: string;
  value: number;
  variant: 'recommend' | 'hype';
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ label, value, variant }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const r = 46;
  const cx = 60;
  const cy = 56;
  const circumference = Math.PI * r;
  const dashOffset = circumference * (1 - clamped / 100);

  let color = '#0066ff';
  let statusText = '表现优秀';

  if (variant === 'recommend') {
    if (clamped >= 80) {
      color = '#0066ff';
      statusText = '值得重点考虑';
    } else if (clamped >= 65) {
      color = '#0ea5e9';
      statusText = '需按需取舍';
    } else {
      color = '#f97316';
      statusText = '谨慎入手';
    }
  } else {
    if (clamped < 25) {
      color = '#16a34a';
      statusText = '宣传实事求是';
    } else if (clamped < 40) {
      color = '#ea580c';
      statusText = '存在适度滤镜';
    } else {
      color = '#dc2626';
      statusText = '营销水分偏高';
    }
  }

  return (
    <div className="gauge-card">
      <div className="gauge-label">{label}</div>
      <svg viewBox="0 0 120 70" className="gauge-svg" role="img" aria-label={`${label}: ${clamped}`}>
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text x={cx} y={cy - 6} textAnchor="middle" className="gauge-number" fill={color}>
          {clamped}
        </text>
      </svg>
      <div className="gauge-status" style={{ color }}>
        {statusText}
      </div>
    </div>
  );
};
