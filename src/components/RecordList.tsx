import React from 'react';
import type { Record, BloodSugarRecord, MealRecord } from '../types';

interface RecordListProps {
  records: Record[];
  onUpdate: () => void;
}

const RecordList: React.FC<RecordListProps> = ({ records, onUpdate }) => {
  // 按时间戳排序，从新到旧
  const sortedRecords = [...records].sort((a, b) => b.timestamp - a.timestamp);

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

  return (
    <div className="record-list">
      <h2>记录列表</h2>
      {sortedRecords.length === 0 ? (
        <div className="empty-message">
          暂无记录，开始添加吧！
        </div>
      ) : (
        <ul>
          {sortedRecords.map((record) => (
            <li key={record.id} className="record-item">
              <div className="record-header">
                <div className="record-meta">
                  <span className="timestamp">
                    {new Date(record.timestamp).toLocaleString('zh-CN')}
                  </span>
                </div>
              </div>
              
              {record.type === 'bloodSugar' ? (
                <div className="blood-sugar-record">
                  <div className="record-content">
                    <div className="record-value">
                      <span className={`status ${getBloodSugarStatus((record as BloodSugarRecord).value)}`}>
                        {getBloodSugarStatusText((record as BloodSugarRecord).value)}
                      </span>
                      <span className="blood-sugar-value">
                        { (record as BloodSugarRecord).value } mmol/L
                      </span>
                      <span className="type">
                        {getBloodSugarTypeText((record as BloodSugarRecord).bloodSugarType)}
                      </span>
                    </div>
                    { (record as BloodSugarRecord).note && (
                      <div className="note">
                        备注: { (record as BloodSugarRecord).note }
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="meal-record">
                  <div className="record-content">
                    <div className="meal-header">
                      <span className="meal-type">
                        {getMealTypeText((record as MealRecord).mealType)}
                      </span>
                    </div>
                    <div className="foods-list">
                      <h4>食物</h4>
                      <ul>
                        {(record as MealRecord).foods.map((food) => (
                          <li key={food.id} className="food-item">
                            <span className="food-name">{food.name}</span>
                            <span className="food-portion">{food.portion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RecordList;