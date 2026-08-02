import React from 'react';
import type { EstimateTimeline as EstimateTimelineType } from '../types';

interface EstimateTimelineProps {
  timeline: EstimateTimelineType[];
}

const ICONS: Record<string, string> = {
  measured: '⚡',
  weather: '☁️',
  seasonal: '📊',
  result: '✓',
};

export default function EstimateTimeline({ timeline }: EstimateTimelineProps) {
  if (timeline.length === 0) return null;

  return (
    <div className="section">
      <h3>How This Was Calculated</h3>
      <div className="timeline" role="list" aria-label="Calculation steps">
        {timeline.map((step, i) => (
          <React.Fragment key={i}>
            <div className="timeline-step card" role="listitem">
              <span className={`timeline-icon icon-${step.icon}`}>
                {ICONS[step.icon] || '•'}
              </span>
              <div className="timeline-content">
                <span className="timeline-label">{step.step}</span>
                <span className="timeline-value">{step.value}</span>
                {step.adjustment && (
                  <span className="timeline-adjustment">{step.adjustment}</span>
                )}
              </div>
            </div>
            {i < timeline.length - 1 && <div className="timeline-arrow">↓</div>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
