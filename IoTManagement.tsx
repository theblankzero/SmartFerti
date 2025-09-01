import { useState, useEffect } from 'react';
import { Wifi, WifiOff, HardDrive, AlertCircle, CheckCircle, RefreshCw, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useApi } from '@/react-app/hooks/useApi';
import type { SensorReading } from '@/shared/types';

interface IoTDeviceStatus {
  deviceId: string;
  deviceName: string;
  location: string;
  status: 'online' | 'offline' | 'warning';
  lastSeen: string;
  batteryLevel?: number;
  signalStrength: number;
}

export default function IoTManagement() {
  const navigate = useNavigate();
  const { data: recentReadings, refetch } = useApi<SensorReading[]>('/api/sensors/latest');
  const [deviceStatus, setDeviceStatus] = useState<IoTDeviceStatus[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  // Show real IoT device status based on actual readings
  useEffect(() => {
    if (recentReadings && recentReadings.length > 0) {
      const latestReading = recentReadings[0];
      const timeDiff = new Date().getTime() - new Date(latestReading.created_at || '').getTime();
      const minutesAgo = Math.floor(timeDiff / (1000 * 60));
      
      // Only show device if we have recent data (within 15 minutes)
      if (minutesAgo < 15) {
        const device: IoTDeviceStatus = {
          deviceId: latestReading.device_id || 'ARDUINO-001',
          deviceName: latestReading.device_name || 'Arduino Sensor Array',
          location: latestReading.location || 'Field Location',
          status: minutesAgo < 5 ? 'online' : minutesAgo < 10 ? 'warning' : 'offline',
          lastSeen: latestReading.created_at || new Date().toISOString(),
          batteryLevel: latestReading.battery_level,
          signalStrength: latestReading.signal_strength || 0
        };
        setDeviceStatus([device]);
      } else {
        setDeviceStatus([]);
      }
    } else {
      setDeviceStatus([]);
    }
  }, [recentReadings]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'offline': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-5 h-5" />;
      case 'warning': return <AlertCircle className="w-5 h-5" />;
      case 'offline': return <WifiOff className="w-5 h-5" />;
      default: return <HardDrive className="w-5 h-5" />;
    }
  };

  const formatLastSeen = (timestamp: string) => {
    const now = new Date();
    const lastSeen = new Date(timestamp);
    const diffMs = now.getTime() - lastSeen.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">IoT Device Management</h1>
        <p className="text-gray-600">Monitor and manage your connected agricultural sensors</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Devices</p>
              <p className="text-2xl font-bold text-gray-900">{deviceStatus.length}</p>
            </div>
            <HardDrive className="w-8 h-8 text-blue-600 hover:text-blue-700 transition-colors duration-200" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Online</p>
              <p className="text-2xl font-bold text-green-600">
                {deviceStatus.filter(d => d.status === 'online').length}
              </p>
            </div>
            <Wifi className="w-8 h-8 text-green-600 hover:text-green-700 transition-colors duration-200" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Offline</p>
              <p className="text-2xl font-bold text-red-600">
                {deviceStatus.filter(d => d.status === 'offline').length}
              </p>
            </div>
            <WifiOff className="w-8 h-8 text-red-600 hover:text-red-700 transition-colors duration-200" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Last Update</p>
              <p className="text-sm font-semibold text-gray-900">
                {recentReadings?.[0] ? formatLastSeen(recentReadings[0].created_at || '') : 'No data'}
              </p>
            </div>
            <RefreshCw 
              className="w-8 h-8 text-blue-600 cursor-pointer hover:animate-spin hover:text-blue-700 transition-colors duration-200" 
              onClick={refetch}
            />
          </div>
        </div>
      </div>

      {/* Device List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {deviceStatus.map((device) => (
          <div
            key={device.deviceId}
            className={`bg-white rounded-xl shadow-lg border-2 p-6 transition-all duration-200 hover:shadow-xl hover:-translate-y-1 cursor-pointer ${
              selectedDevice === device.deviceId ? 'border-blue-300 ring-2 ring-blue-100' : 'border-gray-100'
            }`}
            onClick={() => setSelectedDevice(device.deviceId)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg border-2 ${getStatusColor(device.status)}`}>
                  {getStatusIcon(device.status)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{device.deviceName}</h3>
                  <p className="text-sm text-gray-500">{device.deviceId}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border-2 ${getStatusColor(device.status)}`}>
                {device.status.toUpperCase()}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Location</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{device.location}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Wifi className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Signal</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${device.signalStrength > 70 ? 'bg-green-500' : device.signalStrength > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${device.signalStrength}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{device.signalStrength}%</span>
                </div>
              </div>

              {device.batteryLevel && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border border-gray-400 rounded-sm">
                      <div 
                        className={`h-full rounded-sm ${device.batteryLevel > 50 ? 'bg-green-500' : device.batteryLevel > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${device.batteryLevel}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">Battery</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{device.batteryLevel}%</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last seen</span>
                <span className="text-sm font-medium text-gray-900">{formatLastSeen(device.lastSeen)}</span>
              </div>
            </div>

            
          </div>
        ))}
      </div>

      

      {/* Real-time Data Preview */}
      {recentReadings && recentReadings.length > 0 && (
        <div 
          className="mt-8 bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Latest Sensor Readings</h2>
          </div>
          {/* Farm Context */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="text-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-all duration-200">
              <p className="text-xs text-green-600 mb-1 font-medium">Crop Type</p>
              <p className="text-sm font-semibold text-green-800">{recentReadings[0].crop_type || 'Not specified'}</p>
            </div>
            <div className="text-center p-3 bg-amber-50 rounded-lg hover:bg-amber-100 transition-all duration-200">
              <p className="text-xs text-amber-600 mb-1 font-medium">Soil Type</p>
              <p className="text-sm font-semibold text-amber-800">{recentReadings[0].soil_type || 'Not specified'}</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-all duration-200">
              <p className="text-xs text-purple-600 mb-1 font-medium">Variety</p>
              <p className="text-sm font-semibold text-purple-800">{recentReadings[0].variety || 'Not specified'}</p>
            </div>
          </div>
          
          {/* Sensor Data */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Nitrogen', value: recentReadings[0].nitrogen, unit: 'ppm', color: 'text-green-600', hoverColor: 'hover:text-green-700' },
              { label: 'Phosphorus', value: recentReadings[0].phosphorus, unit: 'ppm', color: 'text-orange-600', hoverColor: 'hover:text-orange-700' },
              { label: 'Potassium', value: recentReadings[0].potassium, unit: 'ppm', color: 'text-purple-600', hoverColor: 'hover:text-purple-700' },
              { label: 'pH Level', value: recentReadings[0].ph_level, unit: '', color: 'text-blue-600', hoverColor: 'hover:text-blue-700' },
              { label: 'Humidity', value: recentReadings[0].humidity, unit: '%', color: 'text-cyan-600', hoverColor: 'hover:text-cyan-700' },
              { label: 'Temperature', value: recentReadings[0].temperature, unit: '°C', color: 'text-red-600', hoverColor: 'hover:text-red-700' },
            ].map((item) => (
              <div key={item.label} className="text-center p-2 rounded-lg hover:bg-gray-50 transition-all duration-200">
                <p className="text-xs text-gray-500 mb-1 hover:text-gray-600 transition-colors duration-200">{item.label}</p>
                <p className={`text-lg font-bold ${item.color} ${item.hoverColor} transition-colors duration-200`}>
                  {item.value.toFixed(1)}{item.unit}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
