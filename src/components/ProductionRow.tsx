import type { ProductionEntry } from '../types';

interface ProductionRowProps {
  entry: ProductionEntry;
  onChange: (entry: ProductionEntry) => void;
  onDelete: () => void;
}

export default function ProductionRow({
  entry,
  onChange,
  onDelete,
}: ProductionRowProps) {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...entry, date: e.target.value });
  };

  const handleKwhChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const kWh = parseFloat(e.target.value);
    if (!isNaN(kWh) && kWh > 0) {
      onChange({ ...entry, kWh });
    } else if (e.target.value === '') {
      onChange({ ...entry, kWh: 0 });
    }
  };

  return (
    <div className="production-row">
      <label htmlFor={`date-${entry.id}`} className="sr-only">
        Date
      </label>
      <input
        id={`date-${entry.id}`}
        type="date"
        value={entry.date}
        onChange={handleDateChange}
      />
      
      <div style={{ flex: 1 }} />
      
      <span className="production-kwh-label">kWh</span>
      <label htmlFor={`kwh-${entry.id}`} className="sr-only">
        kWh
      </label>
      <input
        id={`kwh-${entry.id}`}
        type="number"
        value={entry.kWh}
        onChange={handleKwhChange}
        step="0.1"
        min="0"
        placeholder="0.0"
      />
      
      <button
        type="button"
        className="delete-btn"
        onClick={onDelete}
        aria-label={`Delete entry for ${entry.date}`}
      >
        ×
      </button>
    </div>
  );
}
