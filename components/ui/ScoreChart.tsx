"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6'];

interface ScoreChartProps {
  data?: {
    name: string;
    score: number;
    comment: string;
  }[];
}

export default function ScoreChart({ data }: ScoreChartProps) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-[400px] bg-dark-300 rounded-xl p-6 shadow-md border border-dark-200">
      <h3 className="mb-6 font-semibold">Skill Assessment Diagram</h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 30, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={true} vertical={false} />
          <XAxis type="number" domain={[0, 100]} stroke="#888" />
          <YAxis dataKey="name" type="category" width={140} stroke="#ccc" tick={{ fill: '#ccc' }} />
          <Tooltip 
            cursor={{fill: 'rgba(255, 255, 255, 0.05)'}}
            contentStyle={{ backgroundColor: '#1e1e2d', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
          />
          <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={30}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
