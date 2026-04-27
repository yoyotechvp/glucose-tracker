import React from 'react';
import type { MealRecord } from '../types';
import { storageService } from '../services/storage';

interface MealListProps {
  records: MealRecord[];
  onUpdate: () => void;
}

const MealList: React.FC<MealListProps> = ({ records, onUpdate }) => {
  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      storageService.deleteMealRecord(id);
      onUpdate();
    }
  };

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeLabel = (type: 'breakfast' | 'lunch' | 'dinner' | 'snack'): string => {
    const typeMap = {
      breakfast: '早餐',
      lunch: '午餐',
      dinner: '晚餐',
      snack: '加餐'
    };
    return typeMap[type];
  };

  return (
    <div className="meal-list">
      <h2>餐食记录</h2>
      {records.length === 0 ? (
        <p className="empty-message">暂无记录</p>
      ) : (
        <ul>
          {records
            .sort((a, b) => b.timestamp - a.timestamp)
            .map((record) => (
              <li key={record.id} className="record-item">
                <div className="record-header">
                  <span className="meal-type">{getTypeLabel(record.type)}</span>
                  <span className="timestamp">{formatDate(record.timestamp)}</span>
                </div>
                <div className="foods-list">
                  <h4>食物列表</h4>
                  <ul>
                    {record.foods.map((food) => (
                      <li key={food.id} className="food-item">
                        <span className="food-name">{food.name}</span>
                        <span className="food-portion">{food.portion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(record.id)}
                >
                  删除
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
};

export default MealList;