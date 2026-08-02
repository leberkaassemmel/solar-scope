import { useEffect } from 'react';
import './App.css';
import Hero from './components/Hero';
import LocationInput from './components/LocationInput';
import PriceInput from './components/PriceInput';
import ProductionTable from './components/ProductionTable';
import CalculateButton from './components/CalculateButton';
import ResultsCards from './components/ResultsCards';
import MonthlyChart from './components/MonthlyChart';
import WeatherAnalysis from './components/WeatherAnalysis';
import Insights from './components/Insights';
import EstimateTimeline from './components/EstimateTimeline';
import SystemSizeInfo from './components/SystemSizeInfo';
import ExportMenu from './components/ExportMenu';
import { useSolarApp } from './hooks/useSolarApp';

function App() {
  const app = useSolarApp();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lat = params.get('lat');
    const lng = params.get('lng');
    
    if (lat && lng) {
      app.selectLocation({
        city: params.get('city') || 'Unknown',
        country: params.get('country') || '',
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    }
  }, []);

  const canCalculate = app.productionEntries.filter(e => e.kWh > 0).length >= 2;

  return (
    <div className="app">
      <header className="app-header">
        <a href="/" className="app-logo" onClick={(e) => { e.preventDefault(); app.view === 'calculator' && window.location.reload(); }}>SolarScope</a>
        <ExportMenu 
          onCSV={app.exportCSV} 
          onJSON={app.exportJSON} 
          onPDF={app.exportPDF} 
          onCopyLink={app.copyLink} 
        />
      </header>

      {app.view === 'hero' ? (
        <Hero 
          onLocationDetected={() => app.detectLocation()}
          searchQuery={app.searchQuery}
          searchResults={app.searchResults}
          onSelectCity={app.selectLocation}
          onSearchChange={app.searchCity}
          showSearch={false}
          setShowSearch={() => {}}
        />
      ) : (
        <div className="calculator-flow">
          <div className="flow-container">
            {/* Context bar */}
            <div className="context-bar">
              <LocationInput 
                location={app.location}
                searchQuery={app.searchQuery}
                searchResults={app.searchResults}
                onSelectCity={app.selectLocation}
                onSearchChange={app.searchCity}
              />

              <PriceInput 
                price={app.electricityPrice} 
                currency={app.currency as 'EUR' | 'USD' | 'GBP' | 'NOK' | 'SEK' | 'DKK' | 'CHF' | 'PLN'}
                onChange={app.updatePrice}
                onCurrencyChange={(c) => app.updateCurrency(c)}
              />
            </div>

            {/* Input panel */}
            <div className="input-panel">
              <ProductionTable 
                entries={app.productionEntries}
                onAddDay={app.addProductionEntry}
                onChange={app.updateProductionEntry}
                onDelete={app.deleteProductionEntry}
              />

              <CalculateButton 
                onClick={app.calculate}
                disabled={!canCalculate || app.isCalculating}
                isLoading={app.isCalculating}
              />
            </div>

            {/* Results */}
            {app.calculationResult ? (
              <>
                <section className="results-panel">
                  <ResultsCards 
                    result={app.calculationResult}
                    confidenceBreakdown={app.confidenceBreakdown}
                  />
                  
                  <EstimateTimeline timeline={app.timeline} />
                  
                  <SystemSizeInfo sizeKWp={app.calculationResult.estimatedSystemSizeKWp} />
                </section>

                <MonthlyChart production={app.calculationResult.monthlyProduction} />
                
                <WeatherAnalysis 
                  analysis={app.weatherAnalysis || null}
                  weatherCorrection={app.calculationResult.weatherCorrection}
                />
                
                <Insights insights={app.insights} />
              </>
            ) : (
              <div className="results-placeholder">
                <p>Add at least 2 days of production data and click "Estimate Annual Production" to see your results.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
