import { useState, useEffect } from 'react';
import { Wifi, WifiOff, HardDrive, AlertTriangle, CheckCircle } from 'lucide-react';
import { Link } from 'react-router';
import { useApi } from '@/react-app/hooks/useApi';
import type { SensorReading } from '@/shared/types';

interface IoTDevice {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'warning';
  lastSeen: string;
  batteryLevel?: number;
}

export default function IoTStatusWidget() {
  const { data: recentReadings } = useApi<SensorReading[]>('/api/sensors/latest');
  const [devices, setDevices] = useState<IoTDevice[]>([]);

  useEffect(() => {
    if (recentReadings && recentReadings.length > 0) {
      const latestReading = recentReadings[0];
      const timeDiff = new Date().getTime() - new Date(latestReading.created_at || '').getTime();
      const minutesAgo = Math.floor(timeDiff / (1000 * 60));
      
      // Only show device if we have recent data (within 15 minutes)
      if (minutesAgo < 15) {
        const device: IoTDevice = {
          id: latestReading.device_id || 'UNKNOWN',
          name: latestReading.device_name || 'Arduino Sensor',
          status: minutesAgo < 5 ? 'online' : minutesAgo < 10 ? 'warning' : 'offline',
          lastSeen: latestReading.created_at || new Date().toISOString()
        };
        setDevices([device]);
      } else {
        setDevices([]);
      }
    } else {
      setDevices([]);
    }
  }, [recentReadings]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'offline': return <WifiOff className="w-4 h-4 text-red-500" />;
      default: return <HardDrive className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatLastSeen = (timestamp: string) => {
    const now = new Date();
    const lastSeen = new Date(timestamp);
    const diffMs = now.getTime() - lastSeen.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    return `${diffHours}h ago`;
  };

  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const totalDevices = devices.length;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-blue-100">
            <Wifi className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">IoT Devices</h3>
            <p className="text-sm text-gray-600">{onlineDevices}/{totalDevices} online</p>
          </div>
        </div>
        
        <Link 
          to="/iot"
          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          Manage →
        </Link>
      </div>

      <div className="space-y-3">
        {devices.length > 0 ? (
          devices.map((device) => (
            <div key={device.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                {getStatusIcon(device.status)}
                <div>
                  <p className="text-sm font-medium text-gray-800">{device.name}</p>
                  <p className="text-xs text-gray-500">{device.id}</p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-xs text-gray-500">{formatLastSeen(device.lastSeen)}</p>
                {device.batteryLevel && (
                  <p className="text-xs text-gray-500">Batt: {device.batteryLevel}%</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4">
            <HardDrive className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No devices connected</p>
            <Link 
              to="/iot"
              className="text-blue-600 hover:text-blue-700 text-xs"
            >
              Set up Arduino IoT
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
