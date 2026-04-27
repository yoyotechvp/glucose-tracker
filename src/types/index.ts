export interface FoodItem {
  id: string;
  name: string;
  portion: string;
}

export interface BloodSugarRecord {
  id: string;
  type: 'bloodSugar';
  value: number;
  bloodSugarType: 'fasting' | 'afterMeal';
  timestamp: number;
  note?: string;
}

export interface MealRecord {
  id: string;
  type: 'meal';
  foods: FoodItem[];
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  timestamp: number;
}

export type Record = BloodSugarRecord | MealRecord;

export interface AppState {
  records: Record[];
}