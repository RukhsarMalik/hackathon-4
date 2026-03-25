'use client'

import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

interface ProgressChartProps {
  percentage: number
  size?: 'sm' | 'md' | 'lg'
}

export function ProgressChart({ percentage, size = 'md' }: ProgressChartProps) {
  const heights: Record<string, number> = { sm: 120, md: 200, lg: 280 }
  const data = [{ value: Math.round(percentage), fill: 'hsl(var(--primary))' }]

  return (
    <div className="relative" style={{ height: heights[size] }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="60%"
          outerRadius="100%"
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'hsl(var(--muted))' }} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-3xl font-bold">{Math.round(percentage)}%</p>
          <p className="text-xs text-muted-foreground">Complete</p>
        </div>
      </div>
    </div>
  )
}
