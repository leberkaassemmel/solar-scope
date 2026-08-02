import { useMemo } from 'react';
import type { SolarCalculationResult } from '../types';

interface ResultCardProps {
  value: string;
  unit: string;
  icon: string;
}

export function ResultCard({ value, unit, icon }: ResultCardProps) {
  return (
    <div className="result-card">
      <span className="result-icon">{icon}</span>
      <span className="result-value">{value}</span>
      <span className="result-label">{unit}</span>
    </div>
  );
}

interface ConfidenceCardProps {
  confidence: number;
  breakdown?: Record<string, number>;
}

export function ConfidenceCard({ confidence, breakdown }: ConfidenceCardProps) {
  const level = useMemo(() => {
    if (confidence > 70) return 'high';
    if (confidence >= 40) return 'medium';
    return 'low';
  }, [confidence]);

  const filledSegments = Math.round(confidence / 12.5);

  const segments = Array.from({ length: 8 }, (_, i) => i < filledSegments);

  return (
    <div className="result-card confidence-card">
      <span className="result-icon">🎯</span>
      <span className={`result-value confidence-${level}`}>{confidence}%</span>
      <span className={`result-label confidence-level confidence-${level}`}>
        {level === 'high' ? 'High' : level === 'medium' ? 'Medium' : 'Low'} Confidence
      </span>
      <div className="confidence-bar">
        {segments.map((filled, i) => (
          <div key={i} className={`confidence-segment confidence-${level} ${filled ? 'filled' : ''}`} />
        ))}
      </div>
      {breakdown && Object.keys(breakdown).length > 0 && (
        <div className="confidence-breakdown">
          <span className="confidence-breakdown-label">Based on:</span>
          {Object.entries(breakdown).map(([key, value]) => (
            <div key={key} className="confidence-factor">
              <span className="checkmark">✓</span>
              <span>{key}: +{value}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface ResultsCardsProps {
  result: SolarCalculationResult;
  confidenceBreakdown?: { total: number; breakdown: Record<string, number> } | null;
}

export default function ResultsCards({ result, confidenceBreakdown }: ResultsCardsProps) {
  return (
    <div className="results-grid">
      <ResultCard value={result.annualProductionKWh.toLocaleString()} unit="kWh/year" icon="⚡" />
      <ResultCard value={`€${result.annualSavings.toLocaleString()}`} unit="saved/year" icon="💰" />
      <ResultCard value={`${result.estimatedSystemSizeKWp.toFixed(1)} kWp`} unit="estimated size" icon="🔋" />
      <ConfidenceCard 
        confidence={result.confidence} 
        breakdown={confidenceBreakdown?.breakdown}
      />
    </div>
  );
}
