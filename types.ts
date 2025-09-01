import z from "zod";

// Sensor reading schema
export const SensorReadingSchema = z.object({
  id: z.number().optional(),
  nitrogen: z.number().min(0).max(300),
  phosphorus: z.number().min(0).max(300),
  potassium: z.number().min(0).max(300),
  ph_level: z.number().min(0).max(14),
  humidity: z.number().min(0).max(100),
  temperature: z.number().min(-50).max(60),
  location: z.string().optional(),
  crop_type: z.string().optional(),
  soil_type: z.string().optional(),
  variety: z.string().optional(),
  device_id: z.string().optional(),
  device_name: z.string().optional(),
  signal_strength: z.number().optional(),
  battery_level: z.number().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type SensorReading = z.infer<typeof SensorReadingSchema>;

// Fertilizer recommendation schema
export const RecommendationSchema = z.object({
  id: z.number().optional(),
  sensor_reading_id: z.number().optional(),
  recommended_nitrogen: z.number().min(0),
  recommended_phosphorus: z.number().min(0),
  recommended_potassium: z.number().min(0),
  confidence_score: z.number().min(0).max(1).default(0),
  recommendation_text: z.string().optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type Recommendation = z.infer<typeof RecommendationSchema>;

// API response types
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
});

export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
};
