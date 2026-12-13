'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface DailyCalorieBarItem {
  day: string;
  calories: number;
  proteinG: number;
}

export function WeeklyCalorieBarChart({
  data,
  targetCalories,
}: {
  data: DailyCalorieBarItem[];
  targetCalories: number;
}) {
  return (
    <div style={{ width: '100%', height: 220 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid rgba(148,163,184,0.25)',
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              color: '#f8fafc',
              fontSize: 12,
            }}
          />
          <ReferenceLine y={targetCalories} stroke="#10b981" strokeDasharray="4 4" />
          <Bar dataKey="calories" name="Calories (kcal)" fill="#10b981" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
