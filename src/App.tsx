import { useState, useEffect } from 'react';
import BloodSugarForm from './components/BloodSugarForm';
import BloodSugarList from './components/BloodSugarList';
import MealForm from './components/MealForm';
import MealList from './components/MealList';
import { storageService } from './services/storage';
import type { AppState } from './types';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState<'bloodSugar' | 'meal'>('bloodSugar');
  const [state, setState] = useState<AppState>({
    bloodSugarRecords: [],
    mealRecords: []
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
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'bloodSugar' ? 'active' : ''}`}
            onClick={() => setActiveTab('bloodSugar')}
          >
            血糖记录
          </button>
          <button
            className={`tab ${activeTab === 'meal' ? 'active' : ''}`}
            onClick={() => setActiveTab('meal')}
          >
            餐食记录
          </button>
        </div>
        <div className="tab-content">
          {activeTab === 'bloodSugar' && (
            <div className="blood-sugar-section">
              <BloodSugarForm onAdd={loadData} />
              <BloodSugarList records={state.bloodSugarRecords} onUpdate={loadData} />
            </div>
          )}
          {activeTab === 'meal' && (
            <div className="meal-section">
              <MealForm onAdd={loadData} />
              <MealList records={state.mealRecords} onUpdate={loadData} />
            </div>
          )}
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
