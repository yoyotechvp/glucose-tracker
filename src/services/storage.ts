import type { AppState, BloodSugarRecord, MealRecord } from '../types';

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
        if (parsedState.mealRecords) {
          parsedState.mealRecords = parsedState.mealRecords.map((record: any) => {
            // 如果是旧的数据结构（有name和portion字段），转换为新的数据结构（foods数组）
            if (record.name && record.portion && !record.foods) {
              return {
                ...record,
                foods: [{ id: record.id + '-food', name: record.name, portion: record.portion }]
              };
            }
            return record;
          });
        }
        return parsedState;
      }
    } catch (error) {
      console.error('Error loading state from localStorage:', error);
    }
    return {
      bloodSugarRecords: [],
      mealRecords: []
    };
  },

  addBloodSugarRecord: (record: BloodSugarRecord): void => {
    const state = storageService.loadState();
    state.bloodSugarRecords.push(record);
    storageService.saveState(state);
  },

  addMealRecord: (record: MealRecord): void => {
    const state = storageService.loadState();
    state.mealRecords.push(record);
    storageService.saveState(state);
  },

  deleteBloodSugarRecord: (id: string): void => {
    const state = storageService.loadState();
    state.bloodSugarRecords = state.bloodSugarRecords.filter(record => record.id !== id);
    storageService.saveState(state);
  },

  deleteMealRecord: (id: string): void => {
    const state = storageService.loadState();
    state.mealRecords = state.mealRecords.filter(record => record.id !== id);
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
      state.bloodSugarRecords.forEach(record => {
        const date = new Date(record.timestamp).toLocaleString('zh-CN');
        const type = record.type === 'fasting' ? '空腹' : '餐后2小时';
        csv += `${date},${type},${record.value},${record.note || ''}\n`;
      });
      
      csv += '\n餐食记录\n';
      csv += '时间,类型,食物名称,份量\n';
      state.mealRecords.forEach(record => {
        const date = new Date(record.timestamp).toLocaleString('zh-CN');
        let type = '';
        switch (record.type) {
          case 'breakfast': type = '早餐'; break;
          case 'lunch': type = '午餐'; break;
          case 'dinner': type = '晚餐'; break;
          case 'snack': type = '加餐'; break;
        }
        record.foods.forEach(food => {
          csv += `${date},${type},${food.name},${food.portion}\n`;
        });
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