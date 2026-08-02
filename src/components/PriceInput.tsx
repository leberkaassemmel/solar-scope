import { CURRENCIES, type CurrencyCode } from './constants';

interface PriceInputProps {
  price: number;
  currency: CurrencyCode;
  onChange: (value: number) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

export default function PriceInput({
  price,
  currency,
  onChange,
  onCurrencyChange,
}: PriceInputProps) {
  const symbol = CURRENCIES.find(c => c.code === currency)?.symbol || '€';
  
  return (
    <div className="price-input-group">
      <label className="price-label">Electricity price</label>
      <div className="price-input-wrapper">
        <span className="price-symbol">{symbol}</span>
        <input
          type="number"
          value={price}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          step="0.01"
          min="0"
          className="price-field"
        />
        <select
          value={currency}
          onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
          className="price-currency-select"
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
