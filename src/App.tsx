import { useState, useEffect } from 'react';
import AddRecordForm from './components/AddRecordForm';
import RecordList from './components/RecordList';
import { storageService } from './services/storage';
import type { AppState } from './types';
import './App.css';

function App() {
  const [state, setState] = useState<AppState>({
    records: []
  });

  const loadData = () => {
    const loadedState = storageService.loadState();
    setState(loadedState);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>控糖助手</h1>
      </header>
      <main className="app-main">
        <div className="content-container">
          <AddRecordForm onAdd={loadData} />
          <RecordList records={state.records} onUpdate={loadData} />
          <div className="export-section">
            <h2>数据导出</h2>
            <div className="export-buttons">
              <button
                className="export-btn"
                onClick={() => storageService.downloadData('json')}
              >
                导出为JSON
              </button>
              <button
                className="export-btn"
                onClick={() => storageService.downloadData('csv')}
              >
                导出为CSV
              </button>
            </div>
          </div>
        </div>
      </main>
      <footer className="app-footer">
        <p>控糖助手 © 2026</p>
      </footer>
    </div>
  );
}

export default App;
