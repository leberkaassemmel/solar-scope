interface CloudinessData {
  cloudinessPercent: number;
  historicalAverage: number;
}

// Latitude-based cloudiness model with seasonal variation
// Based on general climate patterns for different latitudes
function getBaseCloudiness(latitude: number): number {
  const absLat = Math.abs(latitude);
  
  // Coastal vs inland adjustment (simulated by longitude pseudo-random)
  const coastalFactor = Math.sin(latitude * 0.1) * 5;
  
  if (absLat <= 23.5) return 40 + coastalFactor;        // Tropics: less cloudy
  if (absLat <= 35) return 45 + coastalFactor;           // Subtropical
  if (absLat <= 45) return 55 + coastalFactor;           // Temperate (Central Europe ~55%)
  if (absLat <= 55) return 60 + coastalFactor;           // Northern Europe (~60-70% for Munich area)
  if (absLat <= 65) return 65 + coastalFactor;           // Scandinavia
  return 70 + coastalFactor;                              // Arctic
}

function getSeasonalCloudinessVariation(month: number, latitude: number): number {
  // Northern hemisphere: more clouds in winter (Oct-Mar), less in summer (Jun-Aug)
  // Southern hemisphere: opposite pattern
  const isNorthern = latitude >= 0;
  
  // Seasonal cycle: peak cloudiness around Dec/Jan (NH) or Jun/Jul (SH)
  const phase = isNorthern ? 0 : 6; // Shift by 6 months for SH
  
  // Cosine wave: -1 in winter, +1 in summer
  const seasonalFactor = Math.cos(((month - phase) / 12) * 2 * Math.PI);
  
  return seasonalFactor * 15; // +/- 15% variation
}

export function getHistoricalCloudiness(
  latitude: number,
  longitude: number,
  startDate: string,
  endDate: string,
): CloudinessData {
  const baseCloudiness = getBaseCloudiness(latitude);
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  const daysInRange = Math.max(
    1,
    Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1,
  );
  
  // Calculate average cloudiness over the measurement period
  let totalCloudiness = 0;
  for (let i = 0; i < daysInRange; i++) {
    const currentDate = new Date(start);
    currentDate.setDate(currentDate.getDate() + i);
    const month = currentDate.getMonth();
    
    // Add some randomness based on date to simulate daily variation
    const daySeed = Math.sin(latitude * (i + 1) * 0.3 + longitude * 0.1) * 8;
    
    totalCloudiness += baseCloudiness + getSeasonalCloudinessVariation(month, latitude) + daySeed;
  }
  
  const cloudinessPercent = Math.round((totalCloudiness / daysInRange) * 10) / 10;
  
  // Historical average is the base value without seasonal adjustment
  const historicalAverage = Math.round(baseCloudiness * 10) / 10;
  
  return {
    cloudinessPercent: Math.max(10, Math.min(95, cloudinessPercent)),
    historicalAverage: Math.max(10, Math.min(95, historicalAverage)),
  };
}
