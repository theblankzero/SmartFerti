import { Thermometer, Droplets, Activity, Beaker } from 'lucide-react';

interface SensorCardProps {
  title: string;
  value: number;
  unit: string;
  icon: 'temperature' | 'humidity' | 'ph' | 'npk';
  status: 'good' | 'warning' | 'critical';
}

const iconMap = {
  temperature: Thermometer,
  humidity: Droplets,
  ph: Beaker,
  npk: Activity,
};

const statusColors = {
  good: 'bg-green-50 border-green-200 text-green-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  critical: 'bg-red-50 border-red-200 text-red-800',
};

const statusDots = {
  good: 'bg-green-400',
  warning: 'bg-yellow-400',
  critical: 'bg-red-400',
};

export default function SensorCard({ title, value, unit, icon, status }: SensorCardProps) {
  const Icon = iconMap[icon];
  
  return (
    <div className={`p-6 rounded-xl border-2 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1 ${statusColors[status]}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-white/50">
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-sm">{title}</h3>
        </div>
        <div className={`w-3 h-3 rounded-full ${statusDots[status]} animate-pulse`}></div>
      </div>
      
      <div className="space-y-1">
        <div className="text-2xl font-bold">
          {value.toFixed(1)}
          <span className="text-sm font-normal ml-1 opacity-75">{unit}</span>
        </div>
        <div className="text-xs opacity-75 capitalize">{status} range</div>
      </div>
    </div>
  );
}
