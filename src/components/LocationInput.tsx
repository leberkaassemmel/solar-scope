import { useState } from 'react';
import type { LocationData } from '../types';

interface LocationInputProps {
  location: LocationData | null;
  searchQuery: string;
  searchResults: LocationData[];
  onSelectCity: (location: LocationData) => void;
  onSearchChange: (query: string) => void;
}

export default function LocationInput({ 
  location, 
  searchQuery, 
  searchResults, 
  onSelectCity, 
  onSearchChange 
}: LocationInputProps) {
  const [editing, setEditing] = useState(false);
  
  if (!location) return null;
  
  const showDropdown = editing && searchQuery.length >= 2;

  return (
    <div className="location-input">
      {!editing ? (
        <button
          type="button"
          className="location-pill"
          onClick={() => setEditing(true)}
        >
          <span className="location-icon">☀</span>
          <span className="location-text">
            <span className="location-city">{location.city}</span>
            {location.country && <span className="location-country">{location.country}</span>}
          </span>
          <svg className="location-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      ) : (
        <div className="location-search">
          <span className="location-icon">☀</span>
          <input
            type="text"
            placeholder="Search city..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            autoFocus
            onBlur={() => {
              if (!showDropdown) setEditing(false);
            }}
            className="location-search-input"
          />
        </div>
      )}

      {showDropdown && (
        <div className="search-results-dropdown">
          {searchResults.length > 0 ? (
            searchResults.map((city, i) => (
              <div 
                key={i} 
                className="search-result-item"
                onClick={() => {
                  onSelectCity(city);
                  setEditing(false);
                }}
              >
                <span className="search-city-name">{city.city}</span>
                <span className="search-city-country">{city.country}</span>
              </div>
            ))
          ) : (
            <div className="search-result-item">
              <span className="search-city-muted">No cities found</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
