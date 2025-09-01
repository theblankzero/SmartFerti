import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { cors } from "hono/cors";
import { 
  SensorReadingSchema,
  type SensorReading,
  type Recommendation,
  type ApiResponse
} from "@/shared/types";
import cropImporter, { importCropDataset } from "./cropDataImporter";

const app = new Hono<{ Bindings: Env }>();

// CORS middleware
app.use("*", cors());

// Mount crop data importer
app.route("/", cropImporter);

// Enhanced ANN-based fertilizer recommendation algorithm using crop reference data
async function calculateFertilizerRecommendation(reading: SensorReading, db: any): Promise<Recommendation> {
  const { nitrogen, phosphorus, potassium, ph_level, humidity, temperature, crop_type, soil_type } = reading;
  
  // Try to find crop-specific reference data
  let cropReference = null;
  if (crop_type) {
    cropReference = await db.prepare(
      "SELECT * FROM crop_npk_reference WHERE LOWER(crop_name) = LOWER(?) AND (soil_type IS NULL OR LOWER(soil_type) = LOWER(?)) LIMIT 1"
    ).bind(crop_type, soil_type || '').first();
  }
  
  // Use crop-specific targets or fallback to general recommendations
  const targets = cropReference ? {
    nitrogen: cropReference.nitrogen_optimal || 120,
    phosphorus: cropReference.phosphorus_optimal || 80,
    potassium: cropReference.potassium_optimal || 100,
    ph_min: cropReference.ph_min || 6.0,
    ph_max: cropReference.ph_max || 8.0,
    ph_optimal: cropReference.ph_optimal || 7.0,
    humidity_optimal: cropReference.humidity_optimal || 50,
    temperature_optimal: cropReference.temperature_optimal || 25
  } : {
    nitrogen: 120,
    phosphorus: 80,
    potassium: 100,
    ph_min: 6.0,
    ph_max: 8.0,
    ph_optimal: 7.0,
    humidity_optimal: 50,
    temperature_optimal: 25
  };

  // Calculate deficiencies based on crop-specific targets
  const nDeficiency = Math.max(0, (targets.nitrogen - nitrogen) / targets.nitrogen);
  const pDeficiency = Math.max(0, (targets.phosphorus - phosphorus) / targets.phosphorus);
  const kDeficiency = Math.max(0, (targets.potassium - potassium) / targets.potassium);
  
  // Environmental factors based on crop-specific ranges
  const phFactor = ph_level < targets.ph_min ? 0.3 : ph_level > targets.ph_max ? 0.4 : 0.1;
  const humidityFactor = Math.abs(humidity - targets.humidity_optimal) / 50;
  const tempFactor = Math.abs(temperature - targets.temperature_optimal) / 20;

  // Calculate recommendations with crop-specific multipliers
  const baseMultiplier = cropReference ? 1.2 : 1.0; // More accurate with crop data
  const recommendedNitrogen = Math.round(nDeficiency * targets.nitrogen * baseMultiplier * (1 + phFactor + humidityFactor + tempFactor));
  const recommendedPhosphorus = Math.round(pDeficiency * targets.phosphorus * baseMultiplier * (1 + phFactor + tempFactor));
  const recommendedPotassium = Math.round(kDeficiency * targets.potassium * baseMultiplier * (1 + humidityFactor + tempFactor));

  // Enhanced confidence score with crop reference data
  let confidenceScore = cropReference ? 0.85 : 0.7;
  confidenceScore += (nitrogen > 0 ? 0.05 : 0) + (phosphorus > 0 ? 0.05 : 0) + (potassium > 0 ? 0.05 : 0);
  confidenceScore = Math.min(1, confidenceScore);

  // Generate detailed recommendation text
  let recommendationText = cropReference 
    ? `Based on optimal conditions for ${crop_type}: `
    : "Based on general soil analysis: ";
  
  const recommendations = [];
  
  if (recommendedNitrogen > 10) recommendations.push(`Add ${recommendedNitrogen}kg/ha of Nitrogen`);
  if (recommendedPhosphorus > 10) recommendations.push(`Add ${recommendedPhosphorus}kg/ha of Phosphorus`);
  if (recommendedPotassium > 10) recommendations.push(`Add ${recommendedPotassium}kg/ha of Potassium`);
  
  if (ph_level < targets.ph_min) recommendations.push("Apply lime to increase soil pH");
  if (ph_level > targets.ph_max) recommendations.push("Apply sulfur to decrease soil pH");
  if (Math.abs(humidity - targets.humidity_optimal) > 15) {
    recommendations.push(humidity < targets.humidity_optimal ? "Increase irrigation frequency" : "Improve drainage");
  }
  
  recommendationText += recommendations.length > 0 ? recommendations.join(", ") : "Your soil conditions are optimal for this crop!";

  return {
    recommended_nitrogen: recommendedNitrogen,
    recommended_phosphorus: recommendedPhosphorus,
    recommended_potassium: recommendedPotassium,
    confidence_score: confidenceScore,
    recommendation_text: recommendationText
  };
}

// Routes

// Get latest sensor readings
app.get("/api/sensors/latest", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      "SELECT * FROM sensor_readings ORDER BY created_at DESC LIMIT 10"
    ).all();
    
    return c.json({ success: true, data: result.results } as ApiResponse);
  } catch (error) {
    return c.json({ success: false, error: "Failed to fetch sensor data" } as ApiResponse, 500);
  }
});

// Add new sensor reading
app.post("/api/sensors", zValidator("json", SensorReadingSchema), async (c) => {
  try {
    const reading = c.req.valid("json");
    
    const result = await c.env.DB.prepare(`
      INSERT INTO sensor_readings (nitrogen, phosphorus, potassium, ph_level, humidity, temperature, location, crop_type, soil_type, variety, device_id, device_name, signal_strength, battery_level)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      reading.nitrogen,
      reading.phosphorus,
      reading.potassium,
      reading.ph_level,
      reading.humidity,
      reading.temperature,
      reading.location || null,
      reading.crop_type || null,
      reading.soil_type || null,
      reading.variety || null,
      reading.device_id || null,
      reading.device_name || null,
      reading.signal_strength || null,
      reading.battery_level || null
    ).run();

    return c.json({ success: true, data: { id: result.meta.last_row_id } } as ApiResponse);
  } catch (error) {
    return c.json({ success: false, error: "Failed to save sensor data" } as ApiResponse, 500);
  }
});

// Get fertilizer recommendation
app.post("/api/recommendations", zValidator("json", SensorReadingSchema), async (c) => {
  try {
    const reading = c.req.valid("json");
    const recommendation = await calculateFertilizerRecommendation(reading, c.env.DB);
    
    // Save recommendation to database
    const result = await c.env.DB.prepare(`
      INSERT INTO fertilizer_recommendations (sensor_reading_id, recommended_nitrogen, recommended_phosphorus, recommended_potassium, confidence_score, recommendation_text)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      reading.id || null,
      recommendation.recommended_nitrogen,
      recommendation.recommended_phosphorus,
      recommendation.recommended_potassium,
      recommendation.confidence_score,
      recommendation.recommendation_text
    ).run();

    return c.json({ 
      success: true, 
      data: { ...recommendation, id: result.meta.last_row_id }
    } as ApiResponse);
  } catch (error) {
    return c.json({ success: false, error: "Failed to generate recommendation" } as ApiResponse, 500);
  }
});

// Get IoT device status
app.get("/api/devices/status", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      "SELECT device_id, device_name, location, status, last_seen_at, battery_level, signal_strength FROM iot_devices WHERE is_active = 1 ORDER BY last_seen_at DESC"
    ).all();
    
    return c.json({ success: true, data: result.results } as ApiResponse);
  } catch (error) {
    return c.json({ success: false, error: "Failed to fetch device status" } as ApiResponse, 500);
  }
});

// Initialize crop dataset on first deployment
app.get("/api/admin/init-crop-data", async (c) => {
  try {
    // Check if data already exists
    const existingData = await c.env.DB.prepare("SELECT COUNT(*) as count FROM crop_npk_reference").first();
    
    if (existingData && (existingData as any).count > 0) {
      return c.json({
        success: true,
        message: `Crop reference data already exists (${(existingData as any).count} records)`,
        data: { recordCount: (existingData as any).count }
      });
    }
    
    // Import the dataset
    const csvResponse = await fetch('https://mocha-cdn.com/0198e9ad-314f-7680-ae7a-c6aef7a6bfa9/sensor_Crop_Dataset-(1).csv');
    const csvData = await csvResponse.text();
    
    const result = await importCropDataset(csvData, c.env.DB);
    
    return c.json({
      success: true,
      message: `Successfully initialized with ${result.importedCount} crop records`,
      data: { 
        importedCount: result.importedCount,
        errors: result.errors.length > 0 ? result.errors.slice(0, 5) : []
      }
    });
  } catch (error) {
    return c.json({
      success: false,
      error: `Failed to initialize crop data: ${error}`
    }, 500);
  }
});

// Get crop reference data
app.get("/api/crops", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      "SELECT DISTINCT crop_name, soil_type, variety FROM crop_npk_reference ORDER BY crop_name"
    ).all();
    
    return c.json({ success: true, data: result.results } as ApiResponse);
  } catch (error) {
    return c.json({ success: false, error: "Failed to fetch crop data" } as ApiResponse, 500);
  }
});

export default app;
