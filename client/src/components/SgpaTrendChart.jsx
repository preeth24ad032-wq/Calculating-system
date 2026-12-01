import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LabelList
} from 'recharts';

function CustomChartTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="bg-[#002244] text-white p-2.5 rounded-[2px] border border-[#e69500] text-xs shadow">
        <p className="font-bold text-[#ffdd57] mb-1">{label}</p>
        <p className="font-mono">
          SGPA: <strong>{item.sgpa > 0 ? item.sgpa.toFixed(2) : 'N/A'}</strong> / 10.00
        </p>
        <p className="text-slate-200 mt-0.5">Credits: {item.credits}</p>
      </div>
    );
  }
  return null;
}

export default function SgpaTrendChart({ semesters = [], cgpa = 0 }) {
  const semMap = new Map(semesters.map((s) => [Number(s.semester), s]));

  // Always show Semester 1 to Semester 8 on X-axis
  const data = [1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
    const found = semMap.get(num);
    return {
      name: `Sem ${num}`,
      sgpa: found ? Number((found.sgpa || 0).toFixed(2)) : 0,
      credits: found ? found.credits || 0 : 0,
      hasData: Boolean(found)
    };
  });

  return (
    <div className="vtu-card overflow-hidden h-full">
      <div className="vtu-card-header flex flex-wrap items-center justify-between gap-2">
        <span>Semester-Wise SGPA Performance Chart (Sem 1 – Sem 8)</span>
        <span className="text-[11px] font-mono font-bold text-[#003366]">
          Overall CGPA: {Number(cgpa || 0).toFixed(2)}
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dee2e6" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#495057', fontWeight: 600 }}
                axisLine={{ stroke: '#ced4da' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 10]}
                ticks={[0, 2, 4, 6, 8, 10]}
                tick={{ fontSize: 11, fill: '#495057' }}
                axisLine={{ stroke: '#ced4da' }}
                tickLine={false}
              />
              <Tooltip content={<CustomChartTooltip />} />
              {cgpa > 0 && (
                <ReferenceLine
                  y={cgpa}
                  stroke="#e69500"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                />
              )}
              <Bar dataKey="sgpa" fill="#003366" radius={[2, 2, 0, 0]} maxBarSize={42}>
                <LabelList
                  dataKey="sgpa"
                  position="top"
                  formatter={(v) => (v > 0 ? Number(v).toFixed(2) : '')}
                  style={{ fontSize: '10px', fill: '#003366', fontWeight: 700, fontFamily: 'monospace' }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
