import type {
  ProductionEntry,
  LocationData,
  SolarCalculationResult,
  WeatherAnalysis,
  Insight,
  EstimateTimeline,
} from '../types';
import { getHistoricalCloudiness } from './weatherService';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calculateSolarProduction(
  entries: ProductionEntry[],
  location: LocationData,
  price: number,
): SolarCalculationResult {
  if (!entries || entries.length === 0) {
    return buildEmptyResult(location);
  }

  const validEntries = entries
    .filter((e) => e.kWh > 0)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  if (validEntries.length === 0) {
    return buildEmptyResult(location);
  }

  const avgDailyProduction = validEntries.reduce((sum, e) => sum + e.kWh, 0) / validEntries.length;
  const measurementDays = validEntries.length;

  // Get weather analysis for the measurement period
  const startDate = validEntries[0].date;
  const endDate = validEntries[validEntries.length - 1].date;
  let cloudinessPercent = 50;
  let historicalAverageCloudiness = 50;

  try {
    const weatherData = getHistoricalCloudiness(
      location.latitude,
      location.longitude,
      startDate,
      endDate,
    );
    cloudinessPercent = weatherData.cloudinessPercent;
    historicalAverageCloudiness = weatherData.historicalAverage;
  } catch {
    // Use defaults if weather data fails
  }

  // Normalize measured production to average weather: production scales with clear-sky fraction
  const clearSkyHistorical = Math.max(1, 100 - historicalAverageCloudiness);
  const clearSkyMeasured = Math.max(1, 100 - cloudinessPercent);
  const weatherMultiplier = clearSkyHistorical / clearSkyMeasured;
  const weatherCorrection = (weatherMultiplier - 1) * 100;

  // Seasonal multiplier based on which months are represented
  const measuredMonthsSet = new Set(validEntries.map((e) => new Date(e.date).getMonth()));
  const seasonalMultiplier = getSeasonalMultiplier(Array.from(measuredMonthsSet), location.latitude);

  // Annual production calculation
  const annualProductionKWh = avgDailyProduction * 365 * weatherMultiplier * seasonalMultiplier;

  // Savings calculation
  const annualSavings = annualProductionKWh * price;

  // Estimated system size based on latitude-specific yield
  const specificYield = getSolarIrradiation(location.latitude);
  const estimatedSystemSizeKWp = specificYield > 0 ? annualProductionKWh / specificYield : 0;

  // Confidence calculation
  const confidenceResult = calculateConfidence(validEntries, {
    cloudinessPercent,
    historicalAverageCloudiness,
    isCloudierThanAverage: cloudinessPercent > historicalAverageCloudiness,
    explanation: '',
  });

  // Generate monthly production distribution
  const annualProductionKWhRounded = Math.round(annualProductionKWh);
  const monthlyProduction = generateMonthlyDistribution(
    annualProductionKWhRounded,
    location.latitude,
  );

  return {
    annualProductionKWh: annualProductionKWhRounded,
    annualSavings: Math.round(annualSavings * 100) / 100,
    estimatedSystemSizeKWp: Math.round(estimatedSystemSizeKWp * 10) / 10,
    confidence: Math.round(confidenceResult.total),
    monthlyProduction,
    weatherCorrection: Math.round(weatherCorrection * 10) / 10,
    seasonalMultiplier: Math.round(seasonalMultiplier * 1000) / 1000,
    measurementDays,
  };
}

export function getSeasonalMultiplier(months: number[], latitude: number): number {
  const uniqueMonths = [...new Set(months)];
  if (uniqueMonths.length === 0) return 1;
  if (uniqueMonths.length >= 12) return 1;

  const factors = getMonthlyFactors(latitude);
  const avgAnnualFactor = factors.reduce((sum, f) => sum + f, 0) / 12;
  const avgMeasuredFactor =
    uniqueMonths.reduce((sum, month) => sum + factors[month], 0) / uniqueMonths.length;

  if (avgMeasuredFactor <= 0) return 1;
  return avgAnnualFactor / avgMeasuredFactor;
}

export function calculateConfidence(
  entries: ProductionEntry[],
  weatherAnalysis: WeatherAnalysis,
): { total: number; breakdown: { measurementLength: number; weatherNormalization: number; seasonalCoverage: number; dataConsistency: number } } {
  const days = entries.length;
  const mean = entries.reduce((sum, e) => sum + e.kWh, 0) / entries.length;
  const stdDev = Math.sqrt(
    entries.reduce((sum, e) => sum + (e.kWh - mean) ** 2, 0) / entries.length,
  );

  // Measurement length scoring
  let measurementLength = 0;
  if (days >= 7) measurementLength += 32;
  const weeks = Math.floor(days / 7);
  if (weeks > 1) {
    measurementLength += 16 * (weeks - 1);
  }

  // Weather normalization scoring
  let weatherNormalization = 0;
  if (Math.abs(weatherAnalysis.cloudinessPercent - weatherAnalysis.historicalAverageCloudiness) > 5) {
    weatherNormalization += 24;
  }

  // Seasonal coverage scoring
  const measuredMonths = new Set(entries.map((e) => new Date(e.date).getMonth()));
  const hasWinter = [11, 0, 1].some((m) => measuredMonths.has(m));
  const hasSummer = [5, 6, 7].some((m) => measuredMonths.has(m));
  const hasSpring = [2, 3, 4].some((m) => measuredMonths.has(m));
  const hasAutumn = [8, 9, 10].some((m) => measuredMonths.has(m));
  const seasonsRepresented = [hasWinter, hasSummer, hasSpring, hasAutumn].filter(Boolean).length;
  const seasonalCoverage = Math.min(seasonsRepresented * 18, 54);

  // Data consistency scoring
  let dataConsistency = 0;
  if (mean > 0 && stdDev < mean) {
    dataConsistency += 10;
  }

  const total = clamp(measurementLength + weatherNormalization + seasonalCoverage + dataConsistency, 0, 100);

  return {
    total,
    breakdown: {
      measurementLength,
      weatherNormalization,
      seasonalCoverage,
      dataConsistency,
    },
  };
}

export function generateInsights(
  result: SolarCalculationResult,
  weatherAnalysis: WeatherAnalysis,
  confidence: number,
): Insight[] {
  const insights: Insight[] = [];

  // Weather-related insight
  if (weatherAnalysis.isCloudierThanAverage) {
    const adjustmentPercent = Math.round(Math.abs(result.weatherCorrection));
    insights.push({
      text: `Your measurements were taken during cloudier weather than average. The annual estimate was adjusted upward by ${adjustmentPercent}%.`,
      type: 'info',
    });
  } else if (weatherAnalysis.cloudinessPercent < weatherAnalysis.historicalAverageCloudiness - 10) {
    const adjustmentPercent = Math.round(Math.abs(result.weatherCorrection));
    insights.push({
      text: `Your measurements were taken during clearer-than-average weather. The annual estimate was adjusted downward by ${adjustmentPercent}%.`,
      type: 'info',
    });
  }

  // Confidence-related insight
  if (confidence < 40) {
    const weeksNeeded = Math.max(1, Math.ceil((56 - confidence) / 16));
    insights.push({
      text: `An additional ${weeksNeeded} week${weeksNeeded > 1 ? 's' : ''} of measurements would significantly increase confidence.`,
      type: 'warning',
    });
  } else if (confidence >= 70) {
    insights.push({
      text: 'Your data provides a solid basis for the estimate.',
      type: 'success',
    });
  }

  // Seasonal coverage insight
  if (result.measurementDays < 14) {
    insights.push({
      text: 'Measurements spanning all four seasons would produce the most accurate estimate.',
      type: 'info',
    });
  }

  // System size insight
  if (result.estimatedSystemSizeKWp > 0 && result.estimatedSystemSizeKWp < 5) {
    insights.push({
      text: `Your estimated system size of ${result.estimatedSystemSizeKWp} kWp is typical for a small residential installation.`,
      type: 'info',
    });
  } else if (result.estimatedSystemSizeKWp >= 10) {
    insights.push({
      text: `Your estimated system size of ${result.estimatedSystemSizeKWp} kWp suggests a large residential or small commercial installation.`,
      type: 'info',
    });
  }

  // Savings insight
  if (result.annualSavings > 0) {
    insights.push({
      text: `At your electricity price, estimated annual savings are approximately €${result.annualSavings.toLocaleString()}.`,
      type: 'success',
    });
  }

  return insights;
}

export function getEstimateTimeline(
  entries: ProductionEntry[],
  result: SolarCalculationResult,
): EstimateTimeline[] {
  const validEntries = entries
    .filter((e) => e.kWh > 0)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  if (validEntries.length === 0) return [];

  const avgDailyProduction = validEntries.reduce((sum, e) => sum + e.kWh, 0) / validEntries.length;
  const totalMeasuredKWh = validEntries.reduce((sum, e) => sum + e.kWh, 0);

  // Calculate intermediate values for the timeline
  const afterWeather = avgDailyProduction * (1 + result.weatherCorrection / 100);

  return [
    {
      step: 'Measured Production',
      value: `${totalMeasuredKWh.toFixed(1)} kWh`,
      adjustment: `${validEntries.length} day${validEntries.length > 1 ? 's' : ''} recorded`,
      icon: 'measured',
    },
    {
      step: 'Weather Correction',
      value: `${avgDailyProduction.toFixed(2)} kWh/day avg`,
      adjustment: result.weatherCorrection !== 0 ? `${result.weatherCorrection > 0 ? '+' : ''}${result.weatherCorrection}%` : undefined,
      icon: 'weather',
    },
    {
      step: 'Seasonal Normalization',
      value: `${afterWeather.toFixed(2)} kWh/day normalized`,
      adjustment: `×${result.seasonalMultiplier}`,
      icon: 'seasonal',
    },
    {
      step: 'Estimated Annual Production',
      value: `${result.annualProductionKWh.toLocaleString()} kWh`,
      adjustment: undefined,
      icon: 'result',
    },
  ];
}

// --- Internal helpers ---

function buildEmptyResult(location: LocationData): SolarCalculationResult {
  const monthlyProduction = generateMonthlyDistribution(0, location.latitude);

  return {
    annualProductionKWh: 0,
    annualSavings: 0,
    estimatedSystemSizeKWp: 0,
    confidence: 0,
    monthlyProduction,
    weatherCorrection: 0,
    seasonalMultiplier: 1,
    measurementDays: 0,
  };
}

function getMonthlyFactors(latitude: number): number[] {
  const northernFactors = [
    0.45, 0.58, 0.78, 1.02, 1.22, 1.35, // Jan-Jun
    1.38, 1.25, 1.02, 0.75, 0.55, 0.42, // Jul-Dec
  ];

  if (latitude >= 0) return northernFactors;

  // Southern hemisphere: peak production in Dec-Feb (summer)
  return northernFactors.map((_, index) => northernFactors[(index + 6) % 12]);
}

function generateMonthlyDistribution(annualKWh: number, latitude: number): number[] {
  if (annualKWh <= 0) return new Array(12).fill(0);

  const factors = getMonthlyFactors(latitude);
  const totalFactor = factors.reduce((sum, f) => sum + f, 0);
  const monthly: number[] = [];
  let allocated = 0;

  for (let i = 0; i < 12; i++) {
    const proportional = (factors[i] / totalFactor) * annualKWh;
    const rounded = i === 11 ? annualKWh - allocated : Math.round(proportional);
    monthly.push(rounded);
    allocated += rounded;
  }

  return monthly;
}

export function getSolarIrradiation(latitude: number): number {
  // Annual specific yield in kWh/kWp/year based on latitude
  // Simplified model: lower latitude = more sun = higher yield
  const absLat = Math.abs(latitude);

  if (absLat <= 15) return 1600;      // Tropics
  if (absLat <= 30) return 1450;      // Subtropical
  if (absLat <= 40) return 1250;      // Temperate
  if (absLat <= 50) return 1050;      // Northern/Central Europe, Canada
  if (absLat <= 60) return 850;       // Scandinavia, Alaska
  if (absLat <= 70) return 650;       // Arctic regions
  return 500;                          // Extreme polar

  // This is a simplified model. Real values vary by local climate,
  // altitude, and microclimate conditions.
}
