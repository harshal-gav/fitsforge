'use client';

import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatWeightValue, weightUnitLabel } from '@/lib/calculators/units';
import type { WeightTrendPoint } from '@/lib/calculators/projection';
import type { UnitSystem } from '@/types';

export interface WeightTrendChartProps {
  points: WeightTrendPoint[];
  targetWeightKg?: number;
  unitSystem: UnitSystem;
  height?: number;
}

export function WeightTrendChart({
  points,
  targetWeightKg,
  unitSystem,
  height = 240,
}: WeightTrendChartProps) {
  const unitLabel = weightUnitLabel(unitSystem);

  const chartData = points.map((pt) => ({
    date: pt.date.slice(5),
    actual: pt.isProjected ? null : formatWeightValue(pt.weightKg, unitSystem),
    movingAvg: pt.isProjected ? null : formatWeightValue(pt.movingAvgKg, unitSystem),
    projected: pt.isProjected ? formatWeightValue(pt.weightKg, unitSystem) : null,
  }));

  const targetDisplay =
    targetWeightKg !== undefined ? formatWeightValue(targetWeightKg, unitSystem) : undefined;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={['auto', 'auto']}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            unit={` ${unitLabel}`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid rgba(148,163,184,0.25)',
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              color: '#f8fafc',
              fontSize: 12,
            }}
          />
          {targetDisplay !== undefined && (
            <ReferenceLine
              y={targetDisplay}
              stroke="#10b981"
              strokeDasharray="4 4"
              label={{
                value: `Goal ${targetDisplay} ${unitLabel}`,
                position: 'insideTopRight',
                fill: '#10b981',
                fontSize: 11,
              }}
            />
          )}
          <Line
            type="monotone"
            dataKey="actual"
            name={`Weight (${unitLabel})`}
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="movingAvg"
            name={`7-day Avg (${unitLabel})`}
            stroke="#10b981"
            strokeWidth={2.5}
            dot={false}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="projected"
            name={`Projected (${unitLabel})`}
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 2.5 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
