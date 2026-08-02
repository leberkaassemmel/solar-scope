import type { Insight } from '../types';

interface InsightsProps {
  insights: Insight[];
}

export default function Insights({ insights }: InsightsProps) {
  return (
    <div className="section">
      <h3>Insights</h3>
      <div className="insights-list">
        {insights.map((insight, i) => (
          <div key={i} className={`insight insight-${insight.type}`}>
            {'• '}{insight.text}
          </div>
        ))}
      </div>
    </div>
  );
}
