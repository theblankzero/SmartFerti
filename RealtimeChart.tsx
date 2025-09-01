import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { SensorReading } from '@/shared/types';

interface RealtimeChartProps {
  data: SensorReading[];
  dataKey: keyof Pick<SensorReading, 'nitrogen' | 'phosphorus' | 'potassium' | 'ph_level' | 'humidity' | 'temperature'>;
  title: string;
  color: string;
  unit: string;
}

export default function RealtimeChart({ data, dataKey, title, color, unit }: RealtimeChartProps) {
  const chartData = data.map((reading, index) => ({
    ...reading,
    time: `${String(index + 1).padStart(2, '0')}:00`,
  })).slice(-10);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#6b7280" 
              fontSize={12}
            />
            <YAxis 
              stroke="#6b7280" 
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value: number) => [`${value.toFixed(1)} ${unit}`, title]}
            />
            <Line 
              type="monotone" 
              dataKey={dataKey} 
              stroke={color} 
              strokeWidth={3}
              dot={{ fill: color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: color, strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
