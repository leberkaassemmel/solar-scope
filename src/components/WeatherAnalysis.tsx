import type { WeatherAnalysis as WeatherAnalysisType } from '../types';

interface WeatherAnalysisSectionProps {
  analysis: WeatherAnalysisType;
  weatherCorrection: number;
}

export function WeatherAnalysisSection({ analysis, weatherCorrection }: WeatherAnalysisSectionProps) {
  return (
    <div className="section">
      <h3>Weather During Measurements</h3>
      <div className="weather-metric">
        <span className="metric-label">Cloudiness</span>
        <span className="metric-value">{analysis.cloudinessPercent}%</span>
      </div>
      <p className="metric-comparison">Historical Average: {analysis.historicalAverageCloudiness}%</p>
      <p className="metric-explanation">{analysis.explanation}</p>
      {weatherCorrection !== 0 && (
        <p className="correction-note">
          The annual estimate has been adjusted by {weatherCorrection > 0 ? '+' : ''}{weatherCorrection.toFixed(1)}%.
        </p>
      )}
    </div>
  );
}

interface WeatherAnalysisWrapperProps {
  analysis: WeatherAnalysisType | null;
  weatherCorrection: number;
}

export default function WeatherAnalysis({ analysis, weatherCorrection }: WeatherAnalysisWrapperProps) {
  if (!analysis) return null;
  return <WeatherAnalysisSection analysis={analysis} weatherCorrection={weatherCorrection} />;
}
