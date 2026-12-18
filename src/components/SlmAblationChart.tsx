import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SLM_ABLATION_DATA } from '@/data/portfolio';

const SlmAblationChart: React.FC = () => {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-display font-semibold text-base text-foreground">
            English–Hindi SLM Ablation Progression (Lower BPB is Better)
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            Verified <code className="font-mono">starter/RUNLOG.md</code> measurements under identical 2,000-step CPU-only training &amp; &lt;2M parameter cap.
          </p>
        </div>
        <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-500 font-semibold">
          -28.04% Dev BPB
        </span>
      </div>

      <div className="h-60 w-full min-w-0 overflow-hidden" aria-label="Bar chart showing dev bits per byte decreasing from 2.3718 baseline to 1.7067 final">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={SLM_ABLATION_DATA}
            margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              tickLine={false}
            />
            <YAxis
              domain={[1.4, 2.5]}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              unit=" bpb"
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--secondary) / 0.4)' }}
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: 'hsl(var(--foreground))',
              }}
              formatter={(value: number) => [`${value.toFixed(4)} bpb`, 'Dev BPB']}
              labelFormatter={(label) => {
                const match = SLM_ABLATION_DATA.find((d) => d.shortLabel === label);
                return match ? `${match.config} (${match.params})` : label;
              }}
            />
            <Bar dataKey="bpb" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {SLM_ABLATION_DATA.map((entry, idx) => (
                <Cell
                  key={entry.shortLabel}
                  fill={
                    idx === SLM_ABLATION_DATA.length - 1
                      ? 'hsl(var(--accent))'
                      : idx === 0
                      ? 'hsl(var(--muted-foreground) / 0.45)'
                      : 'hsl(var(--primary))'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Accessible Data Table Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        {SLM_ABLATION_DATA.map((row) => (
          <div key={row.shortLabel} className="rounded-xl border border-border bg-background/60 p-3">
            <div className="flex items-center justify-between font-mono">
              <span className="text-muted-foreground">{row.params}</span>
              <span className="font-semibold text-foreground">{row.bpb.toFixed(4)} bpb</span>
            </div>
            <p className="font-medium text-foreground mt-1">{row.config}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{row.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SlmAblationChart;
