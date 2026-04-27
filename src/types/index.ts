export interface BloodSugarRecord {
  id: string;
  value: number;
  type: 'fasting' | 'afterMeal';
  timestamp: number;
  note?: string;
}

export interface MealRecord {
  id: string;
  name: string;
  portion: string;
  timestamp: number;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface AppState {
  bloodSugarRecords: BloodSugarRecord[];
  mealRecords: MealRecord[];
}