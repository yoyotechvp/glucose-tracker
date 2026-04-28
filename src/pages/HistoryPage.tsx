import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../services/storage';
import type { Record, BloodSugarRecord, MealRecord } from '../types';

interface GroupedRecords {
  date: string;
  dateLabel: string;
  records: Record[];
}

function HistoryPage() {
  const [groupedRecords, setGroupedRecords] = useState<GroupedRecords[]>([]);

  useEffect(() => {
    const state = storageService.loadState();
    const records = [...state.records].sort((a, b) => b.timestamp - a.timestamp);
    
    const grouped: GroupedRecords[] = [];
    let currentDate = '';

    records.forEach(record => {
      const date = new Date(record.timestamp);
      const dateKey = date.toDateString();
      
      if (dateKey !== currentDate) {
        currentDate = dateKey;
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        let dateLabel = date.toLocaleDateString('zh-CN', {
          month: 'long',
          day: 'numeric',
          weekday: 'short'
        });
        
        if (date.toDateString() === today.toDateString()) {
          dateLabel = '今天';
        } else if (date.toDateString() === yesterday.toDateString()) {
          dateLabel = '昨天';
        }
        
        grouped.push({
          date: dateKey,
          dateLabel,
          records: []
        });
      }
      
      const lastGroup = grouped[grouped.length - 1];
      if (lastGroup) {
        lastGroup.records.push(record);
      }
    });

    grouped.forEach(group => {
      group.records.sort((a, b) => a.timestamp - b.timestamp);
    });

    setGroupedRecords(grouped);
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
    <div className="history-page">
      <header className="page-header">
        <Link to="/" className="back-link">
          <span>←</span>
        </Link>
        <h1>历史记录</h1>
        <div className="header-actions">
          <button 
            className="export-btn"
            onClick={() => storageService.downloadData('csv')}
          >
            导出
          </button>
        </div>
      </header>

      <main className="page-content">
        {groupedRecords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>暂无历史记录</p>
            <Link to="/add" className="empty-action">
              添加第一条记录
            </Link>
          </div>
        ) : (
          <div className="timeline-container">
            {groupedRecords.map((group) => (
              <div key={group.date} className="timeline-day">
                <div className="day-header">
                  <div className="day-dot"></div>
                  <h2 className="day-label">{group.dateLabel}</h2>
                  <span className="day-count">{group.records.length}条记录</span>
                </div>
                
                <div className="day-records">
                  {group.records.map((record) => (
                    <div key={record.id} className={`timeline-item ${record.type}`}>
                      <div className="timeline-line"></div>
                      <div className="timeline-content">
                        <div className="timeline-time">
                          {formatTime(record.timestamp)}
                        </div>
                        
                        {record.type === 'bloodSugar' ? (
                          <div className="blood-sugar-item">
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
                          <div className="meal-item">
                            <span className="meal-type-badge">
                              {getMealTypeText((record as MealRecord).mealType)}
                            </span>
                            <div className="foods-list">
                              {(record as MealRecord).foods.map((food) => (
                                <div key={food.id} className="food-item">
                                  <span className="food-name">{food.name}</span>
                                  <span className="food-portion">{food.portion}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        <Link to="/" className="nav-item">
          <span className="nav-icon">🏠</span>
          <span className="nav-text">首页</span>
        </Link>
        <Link to="/add" className="nav-item add-btn">
          <span className="nav-icon">➕</span>
        </Link>
        <Link to="/history" className="nav-item active">
          <span className="nav-icon">📜</span>
          <span className="nav-text">历史</span>
        </Link>
      </nav>
    </div>
  );
}

export default HistoryPage;