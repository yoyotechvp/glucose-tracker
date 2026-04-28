import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storageService } from '../services/storage';
import type { FoodItem } from '../types';

function AddPage() {
  const navigate = useNavigate();
  const [recordType, setRecordType] = useState<'bloodSugar' | 'meal'>('bloodSugar');
  
  const [bloodSugarValue, setBloodSugarValue] = useState<string>('');
  const [bloodSugarType, setBloodSugarType] = useState<'fasting' | 'afterMeal'>('fasting');
  const [bloodSugarNote, setBloodSugarNote] = useState<string>('');
  const [bloodSugarTimestamp, setBloodSugarTimestamp] = useState<string>(new Date().toISOString().slice(0, 16));
  
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [foods, setFoods] = useState<FoodItem[]>([{ id: Date.now().toString(), name: '', portion: '' }]);
  const [mealTimestamp, setMealTimestamp] = useState<string>(new Date().toISOString().slice(0, 16));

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

  const handleSubmitBloodSugar = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(bloodSugarValue);
    if (!isNaN(value)) {
      const newRecord = {
        id: `bloodSugar-${Date.now()}`,
        type: 'bloodSugar' as const,
        value,
        bloodSugarType,
        timestamp: new Date(bloodSugarTimestamp).getTime(),
        note: bloodSugarNote
      };
      storageService.addRecord(newRecord);
      navigate('/');
    }
  };

  const handleSubmitMeal = (e: React.FormEvent) => {
    e.preventDefault();
    
    const allFoodsValid = foods.every(food => food.name.trim() && food.portion.trim());
    if (!allFoodsValid) {
      alert('请填写所有食物的名称和份量');
      return;
    }

    if (foods.length > 0) {
      const newRecord = {
        id: `meal-${Date.now()}`,
        type: 'meal' as const,
        foods,
        mealType,
        timestamp: new Date(mealTimestamp).getTime()
      };
      storageService.addRecord(newRecord);
      navigate('/');
    }
  };

  return (
    <div className="add-page">
      <header className="page-header">
        <Link to="/" className="back-link">
          <span>←</span>
        </Link>
        <h1>添加记录</h1>
        <div className="header-actions"></div>
      </header>

      <main className="page-content">
        <div className="record-type-selector">
          <button
            className={`record-type-btn ${recordType === 'bloodSugar' ? 'active' : ''}`}
            onClick={() => setRecordType('bloodSugar')}
          >
            血糖记录
          </button>
          <button
            className={`record-type-btn ${recordType === 'meal' ? 'active' : ''}`}
            onClick={() => setRecordType('meal')}
          >
            餐食记录
          </button>
        </div>

        {recordType === 'bloodSugar' ? (
          <form onSubmit={handleSubmitBloodSugar} className="blood-sugar-form">
            <div className="form-group">
              <label htmlFor="bloodSugarValue">血糖值 (mmol/L)</label>
              <input
                type="number"
                id="bloodSugarValue"
                step="0.1"
                min="0"
                max="30"
                value={bloodSugarValue}
                onChange={(e) => setBloodSugarValue(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>测量类型</label>
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    name="bloodSugarType"
                    value="fasting"
                    checked={bloodSugarType === 'fasting'}
                    onChange={() => setBloodSugarType('fasting')}
                  />
                  空腹
                </label>
                <label>
                  <input
                    type="radio"
                    name="bloodSugarType"
                    value="afterMeal"
                    checked={bloodSugarType === 'afterMeal'}
                    onChange={() => setBloodSugarType('afterMeal')}
                  />
                  餐后2小时
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <label>时间</label>
              <input
                type="datetime-local"
                value={bloodSugarTimestamp}
                onChange={(e) => setBloodSugarTimestamp(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="bloodSugarNote">备注</label>
              <input
                type="text"
                id="bloodSugarNote"
                value={bloodSugarNote}
                onChange={(e) => setBloodSugarNote(e.target.value)}
                placeholder="可选"
              />
            </div>
            
            <button type="submit" className="submit-btn">
              添加血糖记录
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitMeal} className="meal-form">
            <div className="form-group">
              <label htmlFor="mealType">餐食类型</label>
              <select
                id="mealType"
                value={mealType}
                onChange={(e) => setMealType(e.target.value as 'breakfast' | 'lunch' | 'dinner' | 'snack')}
                required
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
                value={mealTimestamp}
                onChange={(e) => setMealTimestamp(e.target.value)}
                required
              />
            </div>
            
            <div className="foods-section">
              <h3>食物</h3>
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
                        移除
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
            
            <button type="submit" className="submit-btn" disabled={foods.length === 0}>
              添加餐食记录
            </button>
          </form>
        )}
      </main>

      <nav className="bottom-nav">
        <Link to="/" className="nav-item">
          <span className="nav-icon">🏠</span>
          <span className="nav-text">首页</span>
        </Link>
        <Link to="/add" className="nav-item add-btn active">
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

export default AddPage;