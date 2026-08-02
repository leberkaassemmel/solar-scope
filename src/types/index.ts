export interface ProductionEntry {
  id: number;
  date: string; // YYYY-MM-DD format
  kWh: number;
}

export interface LocationData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface SolarCalculationResult {
  annualProductionKWh: number;
  annualSavings: number;
  estimatedSystemSizeKWp: number;
  confidence: number; // 0-100
  monthlyProduction: number[]; // 12 months of kWh
  weatherCorrection: number; // percentage adjustment
  seasonalMultiplier: number;
  measurementDays: number;
}

export interface WeatherAnalysis {
  cloudinessPercent: number;
  historicalAverageCloudiness: number;
  isCloudierThanAverage: boolean;
  explanation: string;
}

export interface Insight {
  text: string;
  type: 'info' | 'warning' | 'success';
}

export interface ConfidenceBreakdown {
  factors: string[];
}

export interface EstimateTimeline {
  step: string;
  value: string;
  adjustment?: string;
  icon: 'measured' | 'weather' | 'seasonal' | 'result';
}
