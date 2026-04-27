import { useState } from 'react';
import type { BloodSugarRecord } from '../types';
import { storageService } from '../services/storage';

interface BloodSugarFormProps {
  onAdd: () => void;
}

const BloodSugarForm: React.FC<BloodSugarFormProps> = ({ onAdd }) => {
  const [value, setValue] = useState<string>('');
  const [type, setType] = useState<'fasting' | 'afterMeal'>('fasting');
  const [note, setNote] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bloodSugarValue = parseFloat(value);
    if (isNaN(bloodSugarValue) || bloodSugarValue <= 0) {
      alert('请输入有效的血糖值');
      return;
    }

    const newRecord: BloodSugarRecord = {
      id: Date.now().toString(),
      value: bloodSugarValue,
      type,
      timestamp: Date.now(),
      note
    };

    storageService.addBloodSugarRecord(newRecord);
    setValue('');
    setNote('');
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="blood-sugar-form">
      <h2>记录血糖</h2>
      <div className="form-group">
        <label>血糖值 (mmol/L)</label>
        <input
          type="number"
          step="0.1"
          min="1"
          max="30"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label>类型</label>
        <div className="radio-group">
          <label>
            <input
              type="radio"
              value="fasting"
              checked={type === 'fasting'}
              onChange={() => setType('fasting')}
            />
            空腹
          </label>
          <label>
            <input
              type="radio"
              value="afterMeal"
              checked={type === 'afterMeal'}
              onChange={() => setType('afterMeal')}
            />
            餐后2小时
          </label>
        </div>
      </div>
      <div className="form-group">
        <label>备注</label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="可选"
        />
      </div>
      <button type="submit" className="submit-btn">
        保存记录
      </button>
    </form>
  );
};

export default BloodSugarForm;