import React, { useState } from 'react';
import { storageService } from '../services/storage';
import type { FoodItem } from '../types';

interface AddRecordFormProps {
  onAdd: () => void;
}

const AddRecordForm: React.FC<AddRecordFormProps> = ({ onAdd }) => {
  const [recordType, setRecordType] = useState<'bloodSugar' | 'meal'>('bloodSugar');
  
  // 血糖记录状态
  const [bloodSugarValue, setBloodSugarValue] = useState<string>('');
  const [bloodSugarType, setBloodSugarType] = useState<'fasting' | 'afterMeal'>('fasting');
  const [bloodSugarNote, setBloodSugarNote] = useState<string>('');
  
  // 餐食记录状态
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [foodName, setFoodName] = useState<string>('');
  const [foodPortion, setFoodPortion] = useState<string>('');

  const handleAddFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (foodName && foodPortion) {
      const newFood: FoodItem = {
        id: `food-${Date.now()}`,
        name: foodName,
        portion: foodPortion
      };
      setFoods([...foods, newFood]);
      setFoodName('');
      setFoodPortion('');
    }
  };

  const handleRemoveFood = (foodId: string) => {
    setFoods(foods.filter(food => food.id !== foodId));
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
        timestamp: Date.now(),
        note: bloodSugarNote
      };
      storageService.addRecord(newRecord);
      setBloodSugarValue('');
      setBloodSugarType('fasting');
      setBloodSugarNote('');
      onAdd();
    }
  };

  const handleSubmitMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (foods.length > 0) {
      const newRecord = {
        id: `meal-${Date.now()}`,
        type: 'meal' as const,
        foods,
        mealType,
        timestamp: Date.now()
      };
      storageService.addRecord(newRecord);
      setMealType('breakfast');
      setFoods([]);
      onAdd();
    }
  };

  return (
    <div className="add-record-form">
      <h2>添加记录</h2>
      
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
          
          <div className="foods-section">
            <h3>食物</h3>
            {foods.length > 0 && (
              <ul className="foods-list">
                {foods.map((food) => (
                  <li key={food.id} className="food-item">
                    <span className="food-name">{food.name}</span>
                    <span className="food-portion">{food.portion}</span>
                    <button
                      type="button"
                      className="remove-food-btn"
                      onClick={() => handleRemoveFood(food.id)}
                    >
                      移除
                    </button>
                  </li>
                ))}
              </ul>
            )}
            
            <form onSubmit={handleAddFood} className="add-food-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="foodName">食物名称</label>
                  <input
                    type="text"
                    id="foodName"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="foodPortion">份量</label>
                  <input
                    type="text"
                    id="foodPortion"
                    value={foodPortion}
                    onChange={(e) => setFoodPortion(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="add-food-btn">
                添加食物
              </button>
            </form>
          </div>
          
          <button type="submit" className="submit-btn" disabled={foods.length === 0}>
            添加餐食记录
          </button>
        </form>
      )}
    </div>
  );
};

export default AddRecordForm;