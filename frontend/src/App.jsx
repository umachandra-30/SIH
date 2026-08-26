import React, { useState } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import NewDiagnosis from './pages/NewDiagnosis';
import ResultsPage from './pages/ResultsPage';
import HistoryPage from './pages/HistoryPage';

export default function App() {
  const [activePage, setActivePage] = useState('landing');
  const [selectedCancerModule, setSelectedCancerModule] = useState('lung');
  const [currentDiagnosisResult, setCurrentDiagnosisResult] = useState(null);

  const handleSelectModule = (moduleId) => {
    setSelectedCancerModule(moduleId);
    setActivePage('new-diagnosis');
  };

  const handleDiagnosisComplete = (resultData) => {
    setCurrentDiagnosisResult(resultData);
    setActivePage('results');
  };

  const handleViewDiagnosisFromHistory = (resultData) => {
    setCurrentDiagnosisResult(resultData);
    setActivePage('results');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-primary)' }}>
      <Navbar activePage={activePage} setActivePage={setActivePage} />

      <main style={{ flex: 1 }}>
        {activePage === 'landing' && (
          <LandingPage onSelectModule={handleSelectModule} />
        )}

        {activePage === 'dashboard' && (
          <Dashboard 
            onSelectModule={handleSelectModule} 
            onViewDiagnosis={handleViewDiagnosisFromHistory}
          />
        )}

        {activePage === 'new-diagnosis' && (
          <NewDiagnosis 
            initialCancerType={selectedCancerModule} 
            onDiagnosisComplete={handleDiagnosisComplete} 
          />
        )}

        {activePage === 'results' && (
          <ResultsPage 
            diagnosis={currentDiagnosisResult} 
            onNewAnalysis={() => setActivePage('new-diagnosis')}
            onBackToHistory={() => setActivePage('history')}
          />
        )}

        {activePage === 'history' && (
          <HistoryPage onViewDiagnosis={handleViewDiagnosisFromHistory} />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '1.5rem',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        QuantumScan AI Cancer Detection Platform • Multi-Modal Medical ML System
      </footer>
    </div>
  );
}
