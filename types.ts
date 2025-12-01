export enum MealType {
  Breakfast = 'Breakfast',
  Lunch = 'Lunch',
  Dinner = 'Dinner',
  Snack = 'Snack'
}

export interface Meal {
  id: string;
  day: string; // "Monday", "Tuesday", etc. or ISO date
  type: MealType;
  name: string;
  description: string;
  calories?: number;
  tags: string[]; // e.g., "Healthy", "Quick", "Low Carb"
}

export interface GroceryItem {
  id: string;
  name: string;
  category: string;
  checked: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: number;
  groundingMetadata?: any; // For displaying map sources
}

export interface AppState {
  meals: Meal[];
  groceries: GroceryItem[];
  tasks: Task[];
  userPreferences: string; // Long term memory summary
  chatHistory: ChatMessage[];
}

export interface AgentContextProps {
  state: AppState;
  addMeal: (meal: Omit<Meal, 'id'>) => void;
  removeMeal: (id: string) => void;
  addGroceryItem: (item: string) => void;
  toggleGroceryItem: (id: string) => void;
  clearCheckedGroceries: () => void;
  addTask: (task: Omit<Task, 'id' | 'status'>) => void;
  toggleTaskStatus: (id: string) => void;
  updateUserPreferences: (prefs: string) => void;
  addMessage: (role: 'user' | 'model', content: string, groundingMetadata?: any) => void;
  clearHistory: () => void;
}
