import { useState } from 'react';
import type { MealRecord } from '../types';
import { storageService } from '../services/storage';

interface MealFormProps {
  onAdd: () => void;
}

const MealForm: React.FC<MealFormProps> = ({ onAdd }) => {
  const [name, setName] = useState<string>('');
  const [portion, setPortion] = useState<string>('');
  const [type, setType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('请输入餐食名称');
      return;
    }
    if (!portion.trim()) {
      alert('请输入份量');
      return;
    }

    const newRecord: MealRecord = {
      id: Date.now().toString(),
      name,
      portion,
      type,
      timestamp: Date.now()
    };

    storageService.addMealRecord(newRecord);
    setName('');
    setPortion('');
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="meal-form">
      <h2>记录餐食</h2>
      <div className="form-group">
        <label>餐食名称</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如：米饭、蔬菜、肉类等"
          required
        />
      </div>
      <div className="form-group">
        <label>份量</label>
        <input
          type="text"
          value={portion}
          onChange={(e) => setPortion(e.target.value)}
          placeholder="例如：1碗、100g、1份等"
          required
        />
      </div>
      <div className="form-group">
        <label>餐食类型</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as 'breakfast' | 'lunch' | 'dinner' | 'snack')}
        >
          <option value="breakfast">早餐</option>
          <option value="lunch">午餐</option>
          <option value="dinner">晚餐</option>
          <option value="snack">加餐</option>
        </select>
      </div>
      <button type="submit" className="submit-btn">
        保存记录
      </button>
    </form>
  );
};

export default MealForm;