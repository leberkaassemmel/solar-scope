import { useState, useCallback } from 'react';
import type { LocationData } from '../types';

interface HeroProps {
  onLocationDetected: () => void;
  searchQuery: string;
  searchResults: LocationData[];
  onSelectCity: (location: LocationData) => void;
  onSearchChange: (query: string) => void;
  showSearch: boolean;
  setShowSearch: (show: boolean) => void;
}

export default function Hero({ 
  onLocationDetected, 
  searchQuery, 
  searchResults, 
  onSelectCity, 
  onSearchChange,
  showSearch,
  setShowSearch,
}: HeroProps) {
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const handleDetectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () => {
        onLocationDetected();
      },
      () => {},
    );
  }, [onLocationDetected]);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalQuery(e.target.value);
    onSearchChange(e.target.value);
    setShowSearch(true);
  }, [onSearchChange, setShowSearch]);

  return (
    <div className="hero">
      <h1>SolarScope</h1>
      <p>Estimate annual solar production from<br />a few days of measured energy.</p>
      <div className="hero-actions">
        <button type="button" className="btn-primary" onClick={handleDetectLocation}>
          Use my location
        </button>
        <span className="or-text">or</span>
        <div style={{ position: 'relative', width: '100%' }}>
          <input
            type="text"
            placeholder="Search city..."
            className="input-field"
            value={localQuery}
            onChange={handleSearchChange}
            onFocus={() => setShowSearch(true)}
          />
          {showSearch && localQuery.length >= 2 && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map((city, i) => (
                <div 
                  key={i} 
                  className="search-result-item"
                  onClick={() => {
                    onSelectCity(city);
                    setShowSearch(false);
                  }}
                >
                  <span className="search-city-name">{city.city}</span>
                  <span className="search-city-country">{city.country}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
