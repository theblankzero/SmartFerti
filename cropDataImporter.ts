import { Hono } from "hono";

const cropImporter = new Hono<{ Bindings: Env }>();

// Function to parse CSV data and import to database
export async function importCropDataset(csvData: string, db: any) {
  const lines = csvData.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  console.log('CSV Headers:', headers);
  
  let importedCount = 0;
  let errors = [];
  
  for (let i = 1; i < lines.length; i++) {
    try {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      
      // Map CSV columns to our database structure
      // Adjust these mappings based on actual CSV structure
      const cropData = {
        crop_name: values[headers.indexOf('Crop')] || values[headers.indexOf('crop')] || values[headers.indexOf('CROP')] || values[0],
        nitrogen_optimal: parseFloat(values[headers.indexOf('N')] || values[headers.indexOf('Nitrogen')] || values[headers.indexOf('nitrogen')] || '0'),
        phosphorus_optimal: parseFloat(values[headers.indexOf('P')] || values[headers.indexOf('Phosphorus')] || values[headers.indexOf('phosphorus')] || '0'),
        potassium_optimal: parseFloat(values[headers.indexOf('K')] || values[headers.indexOf('Potassium')] || values[headers.indexOf('potassium')] || '0'),
        ph_optimal: parseFloat(values[headers.indexOf('ph')] || values[headers.indexOf('pH')] || values[headers.indexOf('PH')] || '7.0'),
        humidity_optimal: parseFloat(values[headers.indexOf('humidity')] || values[headers.indexOf('Humidity')] || values[headers.indexOf('HUMIDITY')] || '50'),
        temperature_optimal: parseFloat(values[headers.indexOf('temperature')] || values[headers.indexOf('Temperature')] || values[headers.indexOf('TEMPERATURE')] || '25'),
        soil_type: values[headers.indexOf('soil_type')] || values[headers.indexOf('Soil_Type')] || values[headers.indexOf('SOIL_TYPE')] || 'Loamy',
        variety: values[headers.indexOf('variety')] || values[headers.indexOf('Variety')] || values[headers.indexOf('VARIETY')] || null,
        growth_stage: values[headers.indexOf('growth_stage')] || values[headers.indexOf('Growth_Stage')] || null,
        region: values[headers.indexOf('region')] || values[headers.indexOf('Region')] || null,
      };
      
      // Calculate min/max based on optimal values (±20% range)
      const nRange = cropData.nitrogen_optimal * 0.2;
      const pRange = cropData.phosphorus_optimal * 0.2;
      const kRange = cropData.potassium_optimal * 0.2;
      const phRange = 0.5;
      const humidityRange = 10;
      const tempRange = 5;
      
      await db.prepare(`
        INSERT INTO crop_npk_reference (
          crop_name, nitrogen_min, nitrogen_max, nitrogen_optimal,
          phosphorus_min, phosphorus_max, phosphorus_optimal,
          potassium_min, potassium_max, potassium_optimal,
          ph_min, ph_max, ph_optimal,
          humidity_min, humidity_max, humidity_optimal,
          temperature_min, temperature_max, temperature_optimal,
          soil_type, variety, growth_stage, region
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        cropData.crop_name,
        Math.max(0, cropData.nitrogen_optimal - nRange),
        cropData.nitrogen_optimal + nRange,
        cropData.nitrogen_optimal,
        Math.max(0, cropData.phosphorus_optimal - pRange),
        cropData.phosphorus_optimal + pRange,
        cropData.phosphorus_optimal,
        Math.max(0, cropData.potassium_optimal - kRange),
        cropData.potassium_optimal + kRange,
        cropData.potassium_optimal,
        Math.max(0, cropData.ph_optimal - phRange),
        Math.min(14, cropData.ph_optimal + phRange),
        cropData.ph_optimal,
        Math.max(0, cropData.humidity_optimal - humidityRange),
        Math.min(100, cropData.humidity_optimal + humidityRange),
        cropData.humidity_optimal,
        cropData.temperature_optimal - tempRange,
        cropData.temperature_optimal + tempRange,
        cropData.temperature_optimal,
        cropData.soil_type,
        cropData.variety,
        cropData.growth_stage,
        cropData.region
      ).run();
      
      importedCount++;
    } catch (error) {
      errors.push(`Row ${i + 1}: ${error}`);
    }
  }
  
  return { importedCount, errors };
}

// API endpoint to import dataset
cropImporter.post("/api/admin/import-crop-data", async (c) => {
  try {
    // Fetch the CSV data from the uploaded asset
    const csvResponse = await fetch('https://mocha-cdn.com/0198e9ad-314f-7680-ae7a-c6aef7a6bfa9/sensor_Crop_Dataset-(1).csv');
    const csvData = await csvResponse.text();
    
    const result = await importCropDataset(csvData, c.env.DB);
    
    return c.json({
      success: true,
      message: `Successfully imported ${result.importedCount} crop records`,
      errors: result.errors.length > 0 ? result.errors.slice(0, 10) : []
    });
  } catch (error) {
    return c.json({
      success: false,
      error: `Failed to import crop data: ${error}`
    }, 500);
  }
});

export default cropImporter;
