import React from 'react';
import { useAgent } from '../context/AppContext';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  isMobileOpen: boolean;
  closeMobile: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isMobileOpen, closeMobile }) => {
  const { state } = useAgent();
  
  const pendingTasks = state.tasks.filter(t => t.status === 'Pending').length;
  const groceryCount = state.groceries.filter(g => !g.checked).length;
  const mealCount = state.meals.length;

  const menuItems = [
    { id: 'chat', label: 'Chat with Alfred', icon: 'fa-comments' },
    { id: 'meals', label: 'Meal Plan', icon: 'fa-utensils', badge: mealCount },
    { id: 'groceries', label: 'Groceries', icon: 'fa-basket-shopping', badge: groceryCount },
    { id: 'tasks', label: 'Tasks', icon: 'fa-list-check', badge: pendingTasks },
    { id: 'memory', label: 'Memory & Profile', icon: 'fa-brain' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={closeMobile}
        />
      )}

      {/* Sidebar Content */}
      <div className={`
        fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-slate-200 z-30 transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:h-screen
      `}>
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white">
            <i className="fa-solid fa-leaf"></i>
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Alfred</h1>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                closeMobile();
              }}
              className={`
                w-full flex items-center justify-between p-3 rounded-lg transition-colors
                ${currentView === item.id 
                  ? 'bg-primary-50 text-primary-700 font-medium' 
                  : 'text-slate-600 hover:bg-slate-50'}
              `}
            >
              <div className="flex items-center gap-3">
                <i className={`fa-solid ${item.icon} w-5 text-center`}></i>
                <span>{item.label}</span>
              </div>
              {item.badge ? (
                <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full font-bold">
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100">
          <div className="bg-gradient-to-r from-primary-500 to-teal-400 p-4 rounded-xl text-white text-sm shadow-lg">
            <p className="font-semibold mb-1">Daily Quote</p>
            <p className="opacity-90 italic">"Health is the greatest gift, contentment the greatest wealth."</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;