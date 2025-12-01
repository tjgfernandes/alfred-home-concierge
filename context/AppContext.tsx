import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, AgentContextProps, Meal, Task, GroceryItem, ChatMessage, MealType } from '../types';

const defaultState: AppState = {
  meals: [],
  groceries: [],
  tasks: [],
  userPreferences: "Prefer balanced meals. Likes trying new cuisines on weekends.",
  chatHistory: [{
    id: 'welcome',
    role: 'model',
    timestamp: Date.now(),
    content: "Hello! I'm Alfred, your personal home concierge. How can I help you have a wonderful day? I can help with meal planning, groceries, or finding a great place to eat!"
  }]
};

const AppContext = createContext<AgentContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial state from local storage or default
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('alfred_state');
    return saved ? JSON.parse(saved) : defaultState;
  });

  // Persist state changes
  useEffect(() => {
    localStorage.setItem('alfred_state', JSON.stringify(state));
  }, [state]);

  const addMeal = (meal: Omit<Meal, 'id'>) => {
    const newMeal: Meal = { 
        ...meal, 
        tags: meal.tags || [],
        description: meal.description || '',
        id: Date.now().toString() + Math.random() 
    };
    setState(prev => ({ ...prev, meals: [...prev.meals, newMeal] }));
  };

  const removeMeal = (id: string) => {
    setState(prev => ({ ...prev, meals: prev.meals.filter(m => m.id !== id) }));
  };

  const addGroceryItem = (item: string) => {
    // Basic deduplication
    if (state.groceries.some(g => g.name.toLowerCase() === item.toLowerCase())) return;
    
    const newItem: GroceryItem = {
      id: Date.now().toString() + Math.random(),
      name: item,
      category: 'General',
      checked: false
    };
    setState(prev => ({ ...prev, groceries: [...prev.groceries, newItem] }));
  };

  const toggleGroceryItem = (id: string) => {
    setState(prev => ({
      ...prev,
      groceries: prev.groceries.map(g => g.id === id ? { ...g, checked: !g.checked } : g)
    }));
  };

  const clearCheckedGroceries = () => {
    setState(prev => ({
      ...prev,
      groceries: prev.groceries.filter(g => !g.checked)
    }));
  };

  const addTask = (task: Omit<Task, 'id' | 'status'>) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString() + Math.random(),
      status: 'Pending'
    };
    setState(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
  };

  const toggleTaskStatus = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => {
        if (t.id !== id) return t;
        const newStatus = t.status === 'Completed' ? 'Pending' : 'Completed';
        return { ...t, status: newStatus };
      })
    }));
  };

  const updateUserPreferences = (prefs: string) => {
    setState(prev => ({
      ...prev,
      userPreferences: prev.userPreferences + "\n" + prefs
    }));
  };

  const addMessage = (role: 'user' | 'model', content: string, groundingMetadata?: any) => {
    const msg: ChatMessage = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: Date.now(),
      groundingMetadata
    };
    setState(prev => ({ ...prev, chatHistory: [...prev.chatHistory, msg] }));
  };

  const clearHistory = () => {
      setState(prev => ({...prev, chatHistory: [defaultState.chatHistory[0]]}));
  }

  return (
    <AppContext.Provider value={{
      state,
      addMeal,
      removeMeal,
      addGroceryItem,
      toggleGroceryItem,
      clearCheckedGroceries,
      addTask,
      toggleTaskStatus,
      updateUserPreferences,
      addMessage,
      clearHistory
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAgent = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAgent must be used within AppProvider");
  return context;
};