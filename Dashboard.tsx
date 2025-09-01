import { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import SensorCard from '@/react-app/components/SensorCard';
import RecommendationPanel from '@/react-app/components/RecommendationPanel';
import IoTStatusWidget from '@/react-app/components/IoTStatusWidget';
import { useSensorData } from '@/react-app/hooks/useApi';
import type { Recommendation } from '@/shared/types';

export default function Dashboard() {
  const { data: sensorReadings, loading, error, refetch } = useSensorData();
  const [, setRecommendation] = useState<Recommendation | null>(null);
  const [isConnected, setIsConnected] = useState(true);

  // Update connection status based on real sensor data
  useEffect(() => {
    if (sensorReadings && sensorReadings.length > 0) {
      const latestReading = sensorReadings[0];
      const timeDiff = new Date().getTime() - new Date(latestReading.created_at || '').getTime();
      const minutesAgo = Math.floor(timeDiff / (1000 * 60));
      
      // Connected if we have data from within the last 5 minutes
      setIsConnected(minutesAgo < 5);
    } else {
      setIsConnected(false);
    }
  }, [sensorReadings]);

  const latestReading = sensorReadings?.[0];

  const getSensorStatus = (value: number, type: string) => {
    switch (type) {
      case 'nitrogen':
        return value < 50 ? 'critical' : value < 100 ? 'warning' : 'good';
      case 'phosphorus':
        return value < 30 ? 'critical' : value < 60 ? 'warning' : 'good';
      case 'potassium':
        return value < 40 ? 'critical' : value < 80 ? 'warning' : 'good';
      case 'ph':
        return value < 6.0 || value > 8.0 ? 'critical' : value < 6.5 || value > 7.5 ? 'warning' : 'good';
      case 'humidity':
        return value < 30 || value > 80 ? 'critical' : value < 40 || value > 70 ? 'warning' : 'good';
      case 'temperature':
        return value < 15 || value > 35 ? 'critical' : value < 20 || value > 30 ? 'warning' : 'good';
      default:
        return 'good';
    }
  };

  if (loading && !sensorReadings) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-green-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading sensor data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center shadow-lg">
          <p className="text-red-600">Error loading sensor data: {error}</p>
          <button 
            onClick={refetch}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-green-50 via-green-100/30 to-emerald-50 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-200/20 to-emerald-300/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-green-600 via-green-700 to-emerald-600 bg-clip-text text-transparent mb-4">
            AgriFarm
          </h1>
          <p className="text-xl text-gray-600 mb-6 max-w-2xl mx-auto">
            Smart fertilizer recommendations powered by AI and IoT sensors for precision agriculture
          </p>
          
          <div className="flex items-center justify-center space-x-6">
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-full shadow-lg ${
              isConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {isConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              <span className="text-sm font-medium">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            
            <button
              onClick={refetch}
              className="p-3 bg-white text-green-600 hover:text-green-700 rounded-full hover:bg-green-50 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Title */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">IoT Sensor Dashboard</h2>
          <p className="text-gray-600">Real-time soil and environmental monitoring</p>
        </div>

      {latestReading ? (
        <div className="space-y-8">
          {/* Farm Context Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-green-100">
                  <div className="w-5 h-5 bg-green-600 rounded"></div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Crop Type</h4>
                  <p className="text-sm text-gray-600">{latestReading.crop_type || 'Not specified'}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-amber-100">
                  <div className="w-5 h-5 bg-amber-600 rounded"></div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Soil Type</h4>
                  <p className="text-sm text-gray-600">{latestReading.soil_type || 'Not specified'}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-purple-100">
                  <div className="w-5 h-5 bg-purple-600 rounded"></div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">Variety</h4>
                  <p className="text-sm text-gray-600">{latestReading.variety || 'Not specified'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sensor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <SensorCard
              title="Nitrogen (N)"
              value={latestReading.nitrogen}
              unit="ppm"
              icon="npk"
              status={getSensorStatus(latestReading.nitrogen, 'nitrogen')}
            />
            <SensorCard
              title="Phosphorus (P)"
              value={latestReading.phosphorus}
              unit="ppm"
              icon="npk"
              status={getSensorStatus(latestReading.phosphorus, 'phosphorus')}
            />
            <SensorCard
              title="Potassium (K)"
              value={latestReading.potassium}
              unit="ppm"
              icon="npk"
              status={getSensorStatus(latestReading.potassium, 'potassium')}
            />
            <SensorCard
              title="pH Level"
              value={latestReading.ph_level}
              unit=""
              icon="ph"
              status={getSensorStatus(latestReading.ph_level, 'ph')}
            />
            <SensorCard
              title="Humidity"
              value={latestReading.humidity}
              unit="%"
              icon="humidity"
              status={getSensorStatus(latestReading.humidity, 'humidity')}
            />
            <SensorCard
              title="Temperature"
              value={latestReading.temperature}
              unit="°C"
              icon="temperature"
              status={getSensorStatus(latestReading.temperature, 'temperature')}
            />
          </div>

          

          {/* Real-time Monitoring and IoT Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {/* AI Recommendation Panel */}
              <RecommendationPanel
                sensorData={latestReading}
                onRecommendationGenerated={setRecommendation}
              />
            </div>
            
            <div className="lg:col-span-1">
              {/* IoT Device Status */}
              <IoTStatusWidget />
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500">No sensor data available. Please check your IoT device connection.</p>
        </div>
      )}
      </div>
    </div>
  );
}
