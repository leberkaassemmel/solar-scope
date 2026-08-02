import type { ProductionEntry } from '../types';
import ProductionRow from './ProductionRow';

interface ProductionTableProps {
  entries: ProductionEntry[];
  onChange: (entry: ProductionEntry) => void;
  onDelete: (id: number) => void;
  onAddDay: () => void;
}

export default function ProductionTable({
  entries,
  onChange,
  onDelete,
  onAddDay,
}: ProductionTableProps) {

  return (
    <div className="production-panel">
      <div className="production-header">
        <span>Recent Production</span>
        <button type="button" className="add-day-btn" onClick={onAddDay}>
          + Add Day
        </button>
      </div>
      {entries.length > 0 ? (
        <div className="production-grid">
          {entries.map((entry) => (
            <ProductionRow
              key={entry.id}
              entry={entry}
              onChange={(updated) => onChange(updated)}
              onDelete={() => onDelete(entry.id)}
            />
          ))}
        </div>
      ) : (
        <p className="production-empty">No production data yet. Click "+ Add Day" to start.</p>
      )}
    </div>
  );
}
