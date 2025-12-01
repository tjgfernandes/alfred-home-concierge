import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import MealPlanner from './components/MealPlanner';
import GroceryList from './components/GroceryList';
import TaskManager from './components/TaskManager';
import MemoryProfile from './components/MemoryProfile';

const DashboardContent: React.FC<{ view: string }> = ({ view }) => {
  switch (view) {
    case 'chat': return <ChatInterface />;
    case 'meals': return <MealPlanner />;
    case 'groceries': return <GroceryList />;
    case 'tasks': return <TaskManager />;
    case 'memory': return <MemoryProfile />;
    default: return <ChatInterface />;
  }
};

const App: React.FC = () => {
  const [currentView, setView] = useState('chat');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <AppProvider>
      <div className="flex h-screen bg-slate-50 font-sans">
        <Sidebar 
          currentView={currentView} 
          setView={setView} 
          isMobileOpen={isMobileOpen}
          closeMobile={() => setIsMobileOpen(false)}
        />
        
        <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
          {/* Mobile Header */}
          <header className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
               <div className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs">
                 <i className="fa-solid fa-leaf"></i>
               </div>
               <span className="font-bold text-slate-800">Alfred</span>
            </div>
            <button onClick={() => setIsMobileOpen(true)} className="text-slate-600">
              <i className="fa-solid fa-bars text-xl"></i>
            </button>
          </header>

          <div className="flex-1 overflow-hidden p-0 md:p-4">
            <DashboardContent view={currentView} />
          </div>
        </main>
      </div>
    </AppProvider>
  );
};

export default App;