import type { AppState, BloodSugarRecord, MealRecord, Record } from '../types';

const STORAGE_KEY = 'glucose-tracker-state';

export const storageService = {
  saveState: (state: AppState): void => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving state to localStorage:', error);
    }
  },

  loadState: (): AppState => {
    try {
      const storedState = localStorage.getItem(STORAGE_KEY);
      if (storedState) {
        const parsedState = JSON.parse(storedState);
        
        // 兼容旧的数据结构
        if (parsedState.bloodSugarRecords && parsedState.mealRecords) {
          // 转换旧数据结构为新的统一记录结构
          const records: Record[] = [];
          
          // 转换血糖记录
          if (parsedState.bloodSugarRecords) {
            parsedState.bloodSugarRecords.forEach((record: any) => {
              records.push({
                id: record.id,
                type: 'bloodSugar' as const,
                value: record.value,
                bloodSugarType: record.type, // 旧的type字段对应新的bloodSugarType
                timestamp: record.timestamp,
                note: record.note
              });
            });
          }
          
          // 转换餐食记录
          if (parsedState.mealRecords) {
            parsedState.mealRecords.forEach((record: any) => {
              // 如果是旧的数据结构（有name和portion字段），转换为新的数据结构（foods数组）
              let foods = record.foods;
              if (record.name && record.portion && !record.foods) {
                foods = [{ id: record.id + '-food', name: record.name, portion: record.portion }];
              }
              
              records.push({
                id: record.id,
                type: 'meal' as const,
                foods: foods,
                mealType: record.type, // 旧的type字段对应新的mealType
                timestamp: record.timestamp
              });
            });
          }
          
          return { records };
        }
        
        // 确保返回的对象有records字段且为数组
        if (parsedState && Array.isArray(parsedState.records)) {
          return parsedState;
        }
      }
    } catch (error) {
      console.error('Error loading state from localStorage:', error);
    }
    return {
      records: []
    };
  },

  addRecord: (record: Record): void => {
    const state = storageService.loadState();
    state.records.push(record);
    storageService.saveState(state);
  },

  deleteRecord: (id: string): void => {
    const state = storageService.loadState();
    state.records = state.records.filter(record => record.id !== id);
    storageService.saveState(state);
  },

  exportData: (format: 'json' | 'csv'): string => {
    const state = storageService.loadState();
    
    if (format === 'json') {
      return JSON.stringify(state, null, 2);
    } else {
      // Export as CSV
      let csv = '';
      
      // Blood sugar records
      csv += '血糖记录\n';
      csv += '时间,类型,值(mmol/L),备注\n';
      state.records.forEach(record => {
        if (record.type === 'bloodSugar') {
          const bloodSugarRecord = record as BloodSugarRecord;
          const date = new Date(bloodSugarRecord.timestamp).toLocaleString('zh-CN');
          const type = bloodSugarRecord.bloodSugarType === 'fasting' ? '空腹' : '餐后2小时';
          csv += `${date},${type},${bloodSugarRecord.value},${bloodSugarRecord.note || ''}\n`;
        }
      });
      
      csv += '\n餐食记录\n';
      csv += '时间,类型,食物名称,份量\n';
      state.records.forEach(record => {
        if (record.type === 'meal') {
          const mealRecord = record as MealRecord;
          const date = new Date(mealRecord.timestamp).toLocaleString('zh-CN');
          let type = '';
          switch (mealRecord.mealType) {
            case 'breakfast': type = '早餐'; break;
            case 'lunch': type = '午餐'; break;
            case 'dinner': type = '晚餐'; break;
            case 'snack': type = '加餐'; break;
          }
          mealRecord.foods.forEach(food => {
            csv += `${date},${type},${food.name},${food.portion}\n`;
          });
        }
      });
      
      return csv;
    }
  },

  downloadData: (format: 'json' | 'csv'): void => {
    const data = storageService.exportData(format);
    const blob = new Blob([data], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `glucose-tracker-${new Date().toISOString().split('T')[0]}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};