import { useState, useCallback, useEffect } from 'react';
import type { ProductionEntry, LocationData, SolarCalculationResult, WeatherAnalysis, Insight, EstimateTimeline } from '../types';
import { calculateSolarProduction, generateInsights, getEstimateTimeline, calculateConfidence } from '../services/solarCalculation';
import { getHistoricalCloudiness } from '../services/weatherService';

const STORAGE_KEY = 'solarscope_state';

interface AppState {
  view: 'hero' | 'calculator';
  location: LocationData | null;
  electricityPrice: number;
  currency: string;
  productionEntries: ProductionEntry[];
  calculationResult: SolarCalculationResult | null;
  weatherAnalysis: WeatherAnalysis | null;
  confidenceBreakdown: { total: number; breakdown: Record<string, number> } | null;
  insights: Insight[];
  timeline: EstimateTimeline[];
  isCalculating: boolean;
  searchQuery: string;
  searchResults: LocationData[];
}

const defaultState: AppState = {
  view: 'hero',
  location: null,
  electricityPrice: 0.32,
  currency: 'EUR',
  productionEntries: [],
  calculationResult: null,
  weatherAnalysis: null,
  confidenceBreakdown: null,
  insights: [],
  timeline: [],
  isCalculating: false,
  searchQuery: '',
  searchResults: [],
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: '€', USD: '$', GBP: '£', NOK: 'kr', SEK: 'kr', DKK: 'kr', CHF: 'Fr', PLN: 'zł',
};

function getCurrencySymbol(code: string): string {
  return CURRENCY_SYMBOLS[code] || code;
}

function loadState(): Partial<AppState> | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

const MAJOR_CITIES: LocationData[] = [
  { city: 'Munich', country: 'Germany', latitude: 48.1351, longitude: 11.5820, timezone: 'Europe/Berlin' },
  { city: 'Berlin', country: 'Germany', latitude: 52.5200, longitude: 13.4050, timezone: 'Europe/Berlin' },
  { city: 'Hamburg', country: 'Germany', latitude: 53.5511, longitude: 9.9937, timezone: 'Europe/Berlin' },
  { city: 'Frankfurt', country: 'Germany', latitude: 50.1109, longitude: 8.6821, timezone: 'Europe/Berlin' },
  { city: 'Cologne', country: 'Germany', latitude: 50.9375, longitude: 6.9603, timezone: 'Europe/Berlin' },
  { city: 'Vienna', country: 'Austria', latitude: 48.2082, longitude: 16.3738, timezone: 'Europe/Vienna' },
  { city: 'Zurich', country: 'Switzerland', latitude: 47.3769, longitude: 8.5417, timezone: 'Europe/Zurich' },
  { city: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris' },
  { city: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278, timezone: 'Europe/London' },
  { city: 'Amsterdam', country: 'Netherlands', latitude: 52.3676, longitude: 4.9041, timezone: 'Europe/Amsterdam' },
  { city: 'Brussels', country: 'Belgium', latitude: 50.8503, longitude: 4.3517, timezone: 'Europe/Brussels' },
  { city: 'Copenhagen', country: 'Denmark', latitude: 55.6761, longitude: 12.5683, timezone: 'Europe/Copenhagen' },
  { city: 'Stockholm', country: 'Sweden', latitude: 59.3293, longitude: 18.0686, timezone: 'Europe/Stockholm' },
  { city: 'Oslo', country: 'Norway', latitude: 59.9139, longitude: 10.7522, timezone: 'Europe/Oslo' },
  { city: 'Helsinki', country: 'Finland', latitude: 60.1699, longitude: 24.9384, timezone: 'Europe/Helsinki' },
  { city: 'Warsaw', country: 'Poland', latitude: 52.2297, longitude: 21.0122, timezone: 'Europe/Warsaw' },
  { city: 'Prague', country: 'Czech Republic', latitude: 50.0755, longitude: 14.4378, timezone: 'Europe/Prague' },
  { city: 'Budapest', country: 'Hungary', latitude: 47.4979, longitude: 19.0402, timezone: 'Europe/Budapest' },
  { city: 'Rome', country: 'Italy', latitude: 41.9028, longitude: 12.4964, timezone: 'Europe/Rome' },
  { city: 'Milan', country: 'Italy', latitude: 45.4642, longitude: 9.1900, timezone: 'Europe/Rome' },
  { city: 'Barcelona', country: 'Spain', latitude: 41.3874, longitude: 2.1686, timezone: 'Europe/Madrid' },
  { city: 'Madrid', country: 'Spain', latitude: 40.4168, longitude: -3.7038, timezone: 'Europe/Madrid' },
  { city: 'Lisbon', country: 'Portugal', latitude: 38.7223, longitude: -9.1393, timezone: 'Europe/Lisbon' },
  { city: 'Dublin', country: 'Ireland', latitude: 53.3498, longitude: -6.2603, timezone: 'Europe/Dublin' },
  { city: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.0060, timezone: 'America/New_York' },
  { city: 'Los Angeles', country: 'United States', latitude: 34.0522, longitude: -118.2437, timezone: 'America/Los_Angeles' },
  { city: 'Chicago', country: 'United States', latitude: 41.8781, longitude: -87.6298, timezone: 'America/Chicago' },
  { city: 'San Francisco', country: 'United States', latitude: 37.7749, longitude: -122.4194, timezone: 'America/Los_Angeles' },
  { city: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo' },
  { city: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney' },
  { city: 'Singapore', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, timezone: 'Asia/Singapore' },
  { city: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto' },
  { city: 'Vancouver', country: 'Canada', latitude: 49.2827, longitude: -123.1207, timezone: 'America/Vancouver' },
  { city: 'Seattle', country: 'United States', latitude: 47.6062, longitude: -122.3321, timezone: 'America/Los_Angeles' },
  { city: 'Portland', country: 'United States', latitude: 45.5152, longitude: -122.6784, timezone: 'America/Los_Angeles' },
  { city: 'Denver', country: 'United States', latitude: 39.7392, longitude: -104.9903, timezone: 'America/Denver' },
  { city: 'Austin', country: 'United States', latitude: 30.2672, longitude: -97.7431, timezone: 'America/Chicago' },
  { city: 'Miami', country: 'United States', latitude: 25.7617, longitude: -80.1918, timezone: 'America/New_York' },
  { city: 'Bangalore', country: 'India', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata' },
  { city: 'Mumbai', country: 'India', latitude: 19.0760, longitude: 72.8777, timezone: 'Asia/Kolkata' },
  { city: 'Berlin', country: 'Germany', latitude: 52.5200, longitude: 13.4050, timezone: 'Europe/Berlin' },
  { city: 'Salzburg', country: 'Austria', latitude: 47.8095, longitude: 13.0550, timezone: 'Europe/Vienna' },
  { city: 'Innsbruck', country: 'Austria', latitude: 47.2692, longitude: 11.4041, timezone: 'Europe/Vienna' },
  { city: 'Graz', country: 'Austria', latitude: 47.0707, longitude: 15.4395, timezone: 'Europe/Vienna' },
  { city: 'Linz', country: 'Austria', latitude: 48.3069, longitude: 14.2858, timezone: 'Europe/Vienna' },
  { city: 'Cluj-Napoca', country: 'Romania', latitude: 46.7712, longitude: 23.6236, timezone: 'Europe/Bucharest' },
  { city: 'Timisoara', country: 'Romania', latitude: 45.7489, longitude: 21.2087, timezone: 'Europe/Bucharest' },
  { city: 'Brasov', country: 'Romania', latitude: 45.6427, longitude: 25.5887, timezone: 'Europe/Bucharest' },
  { city: 'Iasi', country: 'Romania', latitude: 47.1585, longitude: 27.6014, timezone: 'Europe/Bucharest' },
  { city: 'Constanta', country: 'Romania', latitude: 44.3211, longitude: 28.6127, timezone: 'Europe/Bucharest' },
];

export function useSolarApp() {
  const [state, setState] = useState<AppState>(() => {
    const saved = loadState();
    if (saved) {
      return { ...defaultState, ...saved };
    }
    return defaultState;
  });

  // Auto-detect location on mount
  useEffect(() => {
    if (!state.location && state.view === 'hero') {
      detectLocation();
    }
  }, []);

  // Persist state changes
  useEffect(() => {
    try {
      const toSave = {
        location: state.location,
        electricityPrice: state.electricityPrice,
        currency: state.currency,
        productionEntries: state.productionEntries,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Storage full or unavailable
    }
  }, [state.location, state.electricityPrice, state.currency, state.productionEntries]);

  const detectLocation = useCallback(async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          // Find closest city from our database
          let closestCity = MAJOR_CITIES[0];
          let minDistance = Infinity;
          
          for (const city of MAJOR_CITIES) {
            const dist = Math.sqrt(
              Math.pow(city.latitude - latitude, 2) + 
              Math.pow(city.longitude - longitude, 2)
            );
            if (dist < minDistance) {
              minDistance = dist;
              closestCity = city;
            }
          }
          
          setState(prev => ({
            ...prev,
            location: {
              city: closestCity.city,
              country: closestCity.country,
              latitude,
              longitude,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            view: 'calculator',
          }));
        },
        () => {
          // Geolocation failed - stay on hero screen
        },
        { enableHighAccuracy: false }
      );
    }
  }, []);

  const searchCity = useCallback(async (query: string) => {
    if (!query || query.length < 2) {
      setState(prev => ({ ...prev, searchResults: [], searchQuery: query }));
      return;
    }
    
    const lowerQuery = query.toLowerCase();
    const results = MAJOR_CITIES.filter(
      city => 
        city.city.toLowerCase().includes(lowerQuery) ||
        city.country.toLowerCase().includes(lowerQuery)
    ).slice(0, 8);
    
    setState(prev => ({ ...prev, searchResults: results, searchQuery: query }));
  }, []);

  const selectLocation = useCallback((location: LocationData) => {
    setState(prev => ({
      ...prev,
      location,
      view: 'calculator',
      searchResults: [],
      searchQuery: '',
    }));
  }, []);

  const addProductionEntry = useCallback(() => {
    setState(prev => {
      const lastDate = prev.productionEntries.length > 0 
        ? prev.productionEntries[prev.productionEntries.length - 1].date 
        : '';
      
      let dateStr: string;
      if (lastDate) {
        const lastDay = new Date(lastDate);
        lastDay.setDate(lastDay.getDate() + 1);
        dateStr = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;
      } else {
        const today = new Date();
        dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      }
      
      const nextId = prev.productionEntries.reduce((max, e) => Math.max(max, e.id), 0) + 1;
      
      return {
        ...prev,
        productionEntries: [...prev.productionEntries, { id: nextId, date: dateStr, kWh: 0 }],
      };
    });
  }, []);

  const updateProductionEntry = useCallback((entry: ProductionEntry) => {
    setState(prev => ({
      ...prev,
      productionEntries: prev.productionEntries.map(e => 
        e.id === entry.id ? entry : e
      ),
    }));
  }, []);

  const deleteProductionEntry = useCallback((id: number) => {
    setState(prev => ({
      ...prev,
      productionEntries: prev.productionEntries.filter(e => e.id !== id),
    }));
  }, []);

  const updatePrice = useCallback((price: number) => {
    setState(prev => ({ ...prev, electricityPrice: price }));
  }, []);

  const updateCurrency = useCallback((currency: string) => {
    setState(prev => ({ ...prev, currency }));
  }, []);

  const calculate = useCallback(async () => {
    if (!state.location || state.productionEntries.length < 2) return;
    
    setState(prev => ({ ...prev, isCalculating: true }));
    
    // Simulate brief calculation delay for UX
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const validEntries = state.productionEntries.filter(e => e.kWh > 0);
    if (validEntries.length < 2) {
      setState(prev => ({ ...prev, isCalculating: false }));
      return;
    }
    
    // Sort entries by date
    const sortedEntries = [...validEntries].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    const result = calculateSolarProduction(sortedEntries, state.location, state.electricityPrice);
    
    // Get weather analysis
    let weatherAnalysis: WeatherAnalysis;
    try {
      const startDate = sortedEntries[0].date;
      const endDate = sortedEntries[sortedEntries.length - 1].date;
      const cloudinessData = getHistoricalCloudiness(
        state.location.latitude,
        state.location.longitude,
        startDate,
        endDate,
      );
      
      weatherAnalysis = {
        cloudinessPercent: cloudinessData.cloudinessPercent,
        historicalAverageCloudiness: cloudinessData.historicalAverage,
        isCloudierThanAverage: cloudinessData.cloudinessPercent > cloudinessData.historicalAverage,
        explanation: '',
      };
    } catch {
      weatherAnalysis = {
        cloudinessPercent: 50,
        historicalAverageCloudiness: 50,
        isCloudierThanAverage: false,
        explanation: '',
      };
    }
    
    const confidenceResult = calculateConfidence(sortedEntries, weatherAnalysis);
    const insights = generateInsights(result, weatherAnalysis, confidenceResult.total);
    const timeline = getEstimateTimeline(sortedEntries, result);
    
    setState(prev => ({
      ...prev,
      calculationResult: result,
      weatherAnalysis,
      confidenceBreakdown: confidenceResult,
      insights,
      timeline,
      isCalculating: false,
      view: 'calculator',
    }));
  }, [state.location, state.productionEntries, state.electricityPrice]);

  const exportCSV = useCallback(() => {
    if (!state.calculationResult) return;
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let csv = 'Month,kWh\n';
    state.calculationResult.monthlyProduction.forEach((kWh, i) => {
      csv += `${months[i]},${kWh}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'solarscope-production.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [state.calculationResult]);

  const exportJSON = useCallback(() => {
    if (!state.calculationResult || !state.location) return;
    
    const data = {
      location: state.location,
      electricityPrice: state.electricityPrice,
      currency: state.currency,
      productionEntries: state.productionEntries,
      result: state.calculationResult,
      weatherAnalysis: state.weatherAnalysis,
      confidenceBreakdown: state.confidenceBreakdown,
      insights: state.insights,
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'solarscope-results.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [state.calculationResult, state.location, state.electricityPrice, state.currency, state.productionEntries, state.weatherAnalysis, state.confidenceBreakdown, state.insights]);

  const exportPDF = useCallback(() => {
    window.print();
  }, []);

  const copyLink = useCallback(() => {
    if (!state.location || !state.calculationResult) return;
    
    const params = new URLSearchParams({
      lat: state.location.latitude.toString(),
      lng: state.location.longitude.toString(),
      city: state.location.city,
      country: state.location.country,
      price: state.electricityPrice.toString(),
      currency: state.currency,
    });
    
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url).catch(() => {});
  }, [state.location, state.calculationResult]);

  return {
    ...state,
    detectLocation,
    searchCity,
    selectLocation,
    addProductionEntry,
    updateProductionEntry,
    deleteProductionEntry,
    updatePrice,
    updateCurrency,
    calculate,
    exportCSV,
    exportJSON,
    exportPDF,
    copyLink,
    getCurrencySymbol,
  };
}
