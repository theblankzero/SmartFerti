
-- Add device management fields to sensor_readings table
ALTER TABLE sensor_readings ADD COLUMN device_id TEXT;
ALTER TABLE sensor_readings ADD COLUMN device_name TEXT;
ALTER TABLE sensor_readings ADD COLUMN signal_strength INTEGER;
ALTER TABLE sensor_readings ADD COLUMN battery_level INTEGER;

-- Create IoT devices table for device management
CREATE TABLE iot_devices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL UNIQUE,
  device_name TEXT NOT NULL,
  device_type TEXT DEFAULT 'sensor_array',
  location TEXT,
  wifi_ssid TEXT,
  status TEXT DEFAULT 'offline',
  last_seen_at DATETIME,
  battery_level INTEGER,
  signal_strength INTEGER,
  firmware_version TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default device for existing system
INSERT INTO iot_devices (device_id, device_name, device_type, location, status, last_seen_at, battery_level, signal_strength, firmware_version)
VALUES ('AGF-001', 'Main Field Sensor', 'sensor_array', 'Field-Sector-A', 'online', CURRENT_TIMESTAMP, 85, 78, '1.0.0');
