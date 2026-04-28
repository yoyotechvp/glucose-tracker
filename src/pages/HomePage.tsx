import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../services/storage';
import type { Record, BloodSugarRecord, MealRecord } from '../types';

function HomePage() {
  const [todayRecords, setTodayRecords] = useState<Record[]>([]);

  useEffect(() => {
    const state = storageService.loadState();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStart = today.getTime();
    const todayEnd = todayStart + 24 * 60 * 60 * 1000;

    const records = state.records.filter(record => 
      record.timestamp >= todayStart && record.timestamp < todayEnd
    ).sort((a, b) => a.timestamp - b.timestamp);

    setTodayRecords(records);
  }, []);

  const getBloodSugarStatus = (value: number): 'normal' | 'low' | 'high' => {
    if (value < 3.9) return 'low';
    if (value > 6.1) return 'high';
    return 'normal';
  };

  const getBloodSugarStatusText = (value: number): string => {
    if (value < 3.9) return '偏低';
    if (value > 6.1) return '偏高';
    return '正常';
  };

  const getMealTypeText = (type: string): string => {
    switch (type) {
      case 'breakfast': return '早餐';
      case 'lunch': return '午餐';
      case 'dinner': return '晚餐';
      case 'snack': return '加餐';
      default: return type;
    }
  };

  const getBloodSugarTypeText = (type: string): string => {
    return type === 'fasting' ? '空腹' : '餐后2小时';
  };

  const formatTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="home-page">
      <header className="page-header">
        <h1>控糖助手</h1>
        <p className="date-text">{new Date().toLocaleDateString('zh-CN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          weekday: 'long'
        })}</p>
      </header>

      <main className="page-content">
        <section className="today-section">
          <div className="section-header">
            <h2>今日记录</h2>
            <Link to="/history" className="view-more-btn">
              查看更多
            </Link>
          </div>

          {todayRecords.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <p>今日暂无记录</p>
              <Link to="/add" className="empty-action">
                添加第一条记录
              </Link>
            </div>
          ) : (
            <div className="records-container">
              {todayRecords.map((record) => (
                <div key={record.id} className={`record-card ${record.type}`}>
                  <div className="record-time">
                    {formatTime(record.timestamp)}
                  </div>
                  
                  {record.type === 'bloodSugar' ? (
                    <div className="blood-sugar-content">
                      <span className={`status-badge ${getBloodSugarStatus((record as BloodSugarRecord).value)}`}>
                        {getBloodSugarStatusText((record as BloodSugarRecord).value)}
                      </span>
                      <span className="blood-sugar-value">
                        {(record as BloodSugarRecord).value} mmol/L
                      </span>
                      <span className="record-type">
                        {getBloodSugarTypeText((record as BloodSugarRecord).bloodSugarType)}
                      </span>
                      {(record as BloodSugarRecord).note && (
                        <p className="record-note">{(record as BloodSugarRecord).note}</p>
                      )}
                    </div>
                  ) : (
                    <div className="meal-content">
                      <span className="meal-type-badge">
                        {getMealTypeText((record as MealRecord).mealType)}
                      </span>
                      <div className="foods-summary">
                        {(record as MealRecord).foods.map((food, index) => (
                          <span key={food.id} className="food-tag">
                            {food.name} ({food.portion}){index < (record as MealRecord).foods.length - 1 ? '、' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="quick-actions">
          <h3>快捷操作</h3>
          <div className="action-buttons">
            <Link to="/add" className="action-btn primary">
              <span className="btn-icon">➕</span>
              <span className="btn-text">添加记录</span>
            </Link>
            <Link to="/history" className="action-btn secondary">
              <span className="btn-icon">📊</span>
              <span className="btn-text">历史记录</span>
            </Link>
          </div>
        </section>
      </main>

      <nav className="bottom-nav">
        <Link to="/" className="nav-item active">
          <span className="nav-icon">🏠</span>
          <span className="nav-text">首页</span>
        </Link>
        <Link to="/add" className="nav-item add-btn">
          <span className="nav-icon">➕</span>
        </Link>
        <Link to="/history" className="nav-item">
          <span className="nav-icon">📜</span>
          <span className="nav-text">历史</span>
        </Link>
      </nav>
    </div>
  );
}

export default HomePage;