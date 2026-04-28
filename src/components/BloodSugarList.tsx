import React from 'react';
import type { BloodSugarRecord } from '../types';
import { storageService } from '../services/storage';

interface BloodSugarListProps {
  records: BloodSugarRecord[];
  onUpdate: () => void;
}

const BloodSugarList: React.FC<BloodSugarListProps> = ({ records, onUpdate }) => {
  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这条记录吗？')) {
      storageService.deleteRecord(id);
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

  const getTypeLabel = (type: 'fasting' | 'afterMeal'): string => {
    return type === 'fasting' ? '空腹' : '餐后2小时';
  };

  const getStatusClass = (value: number, type: 'fasting' | 'afterMeal'): string => {
    if (type === 'fasting') {
      if (value < 3.9) return 'low';
      if (value > 6.1) return 'high';
    } else {
      if (value < 3.9) return 'low';
      if (value > 7.8) return 'high';
    }
    return 'normal';
  };

  return (
    <div className="blood-sugar-list">
      <h2>血糖记录</h2>
      {records.length === 0 ? (
        <p className="empty-message">暂无记录</p>
      ) : (
        <ul>
          {records
            .sort((a, b) => b.timestamp - a.timestamp)
            .map((record) => (
              <li key={record.id} className="record-item">
                <div className="record-header">
                  <span className={`status ${getStatusClass(record.value, record.bloodSugarType)}`}>
                    {record.value} mmol/L
                  </span>
                  <span className="type">{getTypeLabel(record.bloodSugarType)}</span>
                </div>
                <div className="record-meta">
                  <span className="timestamp">{formatDate(record.timestamp)}</span>
                  {record.note && <span className="note">{record.note}</span>}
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

export default BloodSugarList;