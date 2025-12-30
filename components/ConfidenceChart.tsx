import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface ConfidenceChartProps {
  data: number[];
}

const ConfidenceChart: React.FC<ConfidenceChartProps> = ({ data }) => {
  const chartData = data.map((val, idx) => ({
    stage: idx,
    confidence: val,
    normalized: ((val + 1) / 2) * 100 // Convert -1..1 to 0..100 for display
  }));

  return (
    <div className="w-full h-64 border border-slate-800 bg-slate-900/30 rounded-lg p-4 relative">
        <div className="absolute top-2 left-4 text-xs font-mono text-slate-500 uppercase tracking-wider z-10">Narrative Confidence Arc</div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#05FFA1" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#05FFA1" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
          <XAxis dataKey="stage" hide />
          <YAxis domain={[-1, 1]} stroke="#475569" fontSize={12} width={30} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#334155', color: '#E2E8F0' }}
            itemStyle={{ color: '#05FFA1' }}
            formatter={(value: number) => [value.toFixed(2), "Confidence"]}
            labelFormatter={() => ""}
          />
          <ReferenceLine y={0} stroke="#94A3B8" strokeDasharray="3 3" />
          <Area 
            type="monotone" 
            dataKey="confidence" 
            stroke="#05FFA1" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorConfidence)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ConfidenceChart;
