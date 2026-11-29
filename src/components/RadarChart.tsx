import React, { useState } from 'react';
import { RadarScore } from '../types';

interface RadarChartProps {
  data: RadarScore[];
}

export const RadarChart: React.FC<RadarChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length < 3) return null;

  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 92;
  const count = data.length;

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (radius * Math.max(0, Math.min(100, value))) / 100;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const buildPolygon = (values: number[]) =>
    values
      .map((val, idx) => {
        const pt = getPoint(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const levels = [25, 50, 75, 100];
  const activeItem = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="radar-wrapper">
      <svg viewBox={`0 0 ${size} ${size}`} className="radar-svg" role="img" aria-label="官方宣传与知乎实测对比雷达图">
        {levels.map((lvl) => (
          <polygon
            key={lvl}
            points={buildPolygon(Array(count).fill(lvl))}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray={lvl === 100 ? undefined : '3,3'}
          />
        ))}

        {data.map((item, idx) => {
          const end = getPoint(idx, 100);
          const labelPt = getPoint(idx, 124);
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={item.dimension}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke={isHovered ? '#0066ff' : '#e2e8f0'}
                strokeWidth={isHovered ? '1.8' : '1'}
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`radar-label ${isHovered ? 'is-active' : ''}`}
              >
                {item.dimension}
              </text>
            </g>
          );
        })}

        <polygon
          points={buildPolygon(data.map((d) => d.officialScore))}
          fill="rgba(249, 115, 22, 0.14)"
          stroke="#f97316"
          strokeWidth="2"
          strokeDasharray="4,3"
        />

        <polygon
          points={buildPolygon(data.map((d) => d.zhihuScore))}
          fill="rgba(0, 102, 255, 0.22)"
          stroke="#0066ff"
          strokeWidth="2.4"
        />

        {data.map((item, idx) => {
          const ptZhihu = getPoint(idx, item.zhihuScore);
          const ptOff = getPoint(idx, item.officialScore);
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={`${item.dimension}-dots`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={ptOff.x}
                cy={ptOff.y}
                r={isHovered ? 4.5 : 3}
                fill="#f97316"
                stroke="#fff"
                strokeWidth="1.2"
              />
              <circle
                cx={ptZhihu.x}
                cy={ptZhihu.y}
                r={isHovered ? 5.5 : 3.8}
                fill="#0066ff"
                stroke="#fff"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>

      {activeItem ? (
        <div className="radar-tooltip">
          <strong>{activeItem.dimension}</strong>：官方 {activeItem.officialScore} 分 vs 知乎实测{' '}
          {activeItem.zhihuScore} 分（预期差{' '}
          {activeItem.officialScore - activeItem.zhihuScore > 0
            ? `-${activeItem.officialScore - activeItem.zhihuScore}`
            : `+${Math.abs(activeItem.officialScore - activeItem.zhihuScore)}`}
          ）
        </div>
      ) : (
        <div className="radar-legend">
          <span className="legend-item">
            <span className="legend-dot official" /> 官方/全网宣传口径
          </span>
          <span className="legend-item">
            <span className="legend-dot zhihu" /> 知乎一线实测评分
          </span>
        </div>
      )}
    </div>
  );
};
