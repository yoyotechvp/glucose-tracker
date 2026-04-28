import { useState } from 'react';
import type { MealRecord, FoodItem } from '../types';
import { storageService } from '../services/storage';

interface MealFormProps {
  onAdd: () => void;
}

const MealForm: React.FC<MealFormProps> = ({ onAdd }) => {
  const [foods, setFoods] = useState<FoodItem[]>([{ id: Date.now().toString(), name: '', portion: '' }]);
  const [type, setType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [timestamp, setTimestamp] = useState<string>(new Date().toISOString().slice(0, 16));

  const addFoodItem = () => {
    setFoods([...foods, { id: Date.now().toString(), name: '', portion: '' }]);
  };

  const removeFoodItem = (id: string) => {
    if (foods.length > 1) {
      setFoods(foods.filter(food => food.id !== id));
    }
  };

  const updateFoodItem = (id: string, field: 'name' | 'portion', value: string) => {
    setFoods(foods.map(food => 
      food.id === id ? { ...food, [field]: value } : food
    ));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证所有食物项
    const allFoodsValid = foods.every(food => food.name.trim() && food.portion.trim());
    if (!allFoodsValid) {
      alert('请填写所有食物的名称和份量');
      return;
    }

    const newRecord: MealRecord = {
      id: Date.now().toString(),
      type: 'meal',
      foods,
      mealType: type,
      timestamp: new Date(timestamp).getTime()
    };

    storageService.addRecord(newRecord);
    setFoods([{ id: Date.now().toString(), name: '', portion: '' }]);
    setType('breakfast');
    setTimestamp(new Date().toISOString().slice(0, 16));
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="meal-form">
      <h2>记录餐食</h2>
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
      <div className="form-group">
        <label>时间</label>
        <input
          type="datetime-local"
          value={timestamp}
          onChange={(e) => setTimestamp(e.target.value)}
          required
        />
      </div>
      <div className="foods-section">
        <h3>食物列表</h3>
        {foods.map((food, index) => (
          <div key={food.id} className="food-item">
            <div className="food-item-header">
              <span>食物 {index + 1}</span>
              {foods.length > 1 && (
                <button
                  type="button"
                  className="remove-food-btn"
                  onClick={() => removeFoodItem(food.id)}
                >
                  删除
                </button>
              )}
            </div>
            <div className="food-item-fields">
              <div className="form-group">
                <label>食物名称</label>
                <input
                  type="text"
                  value={food.name}
                  onChange={(e) => updateFoodItem(food.id, 'name', e.target.value)}
                  placeholder="例如：米饭、蔬菜、肉类等"
                  required
                />
              </div>
              <div className="form-group">
                <label>份量</label>
                <input
                  type="text"
                  value={food.portion}
                  onChange={(e) => updateFoodItem(food.id, 'portion', e.target.value)}
                  placeholder="例如：1碗、100g、1份等"
                  required
                />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="add-food-btn"
          onClick={addFoodItem}
        >
          添加食物
        </button>
      </div>
      <button type="submit" className="submit-btn">
        保存记录
      </button>
    </form>
  );
};

export default MealForm;