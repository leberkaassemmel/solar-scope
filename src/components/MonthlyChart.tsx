import { useMemo } from 'react';

const MONTHS = [
  { short: 'Jan', full: 'January' },
  { short: 'Feb', full: 'February' },
  { short: 'Mar', full: 'March' },
  { short: 'Apr', full: 'April' },
  { short: 'May', full: 'May' },
  { short: 'Jun', full: 'June' },
  { short: 'Jul', full: 'July' },
  { short: 'Aug', full: 'August' },
  { short: 'Sep', full: 'September' },
  { short: 'Oct', full: 'October' },
  { short: 'Nov', full: 'November' },
  { short: 'Dec', full: 'December' },
];

interface MonthlyChartProps {
  monthlyProduction: number[];
}

export function MonthlyChart({ monthlyProduction }: MonthlyChartProps) {
  const maxProduction = useMemo(() => Math.max(...monthlyProduction), [monthlyProduction]);

  return (
    <div className="chart-section">
      <h3>Monthly Production</h3>
      <div className="monthly-chart">
        {MONTHS.map((month, i) => {
          const production = monthlyProduction[i] || 0;
          const widthPercent = maxProduction > 0 ? (production / maxProduction * 100) : 0;

          return (
            <div key={i} className="chart-row">
              <span className="month-label">{month.short}</span>
              <div className="chart-bar-container">
                <div
                  className="chart-bar"
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
              <span className="chart-value">{production.toLocaleString('en-US', { maximumFractionDigits: 1 })}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}


interface MonthlyChartWrapperProps {
  production: number[];
}

function MonthlyChartDefault({ production }: MonthlyChartWrapperProps) {
  return <MonthlyChart monthlyProduction={production} />;
}

export default MonthlyChartDefault;
