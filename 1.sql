
CREATE TABLE sensor_readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nitrogen REAL NOT NULL,
  phosphorus REAL NOT NULL,
  potassium REAL NOT NULL,
  ph_level REAL NOT NULL,
  humidity REAL NOT NULL,
  temperature REAL NOT NULL,
  location TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fertilizer_products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  nitrogen_content REAL NOT NULL,
  phosphorus_content REAL NOT NULL,
  potassium_content REAL NOT NULL,
  price REAL NOT NULL,
  price_unit TEXT DEFAULT 'per kg',
  image_url TEXT,
  stock_quantity INTEGER DEFAULT 0,
  is_available BOOLEAN DEFAULT true,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fertilizer_recommendations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sensor_reading_id INTEGER,
  recommended_nitrogen REAL NOT NULL,
  recommended_phosphorus REAL NOT NULL,
  recommended_potassium REAL NOT NULL,
  confidence_score REAL DEFAULT 0.0,
  recommendation_text TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  fertilizer_product_id INTEGER,
  quantity REAL NOT NULL,
  total_amount REAL NOT NULL,
  status TEXT DEFAULT 'pending',
  delivery_address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
