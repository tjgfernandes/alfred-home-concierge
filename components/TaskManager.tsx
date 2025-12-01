import React from 'react';
import { useAgent } from '../context/AppContext';

const TaskManager: React.FC = () => {
  const { state, toggleTaskStatus } = useAgent();

  const getPriorityColor = (p: string) => {
      switch(p) {
          case 'High': return 'bg-rose-100 text-rose-700 border-rose-200';
          case 'Medium': return 'bg-amber-100 text-amber-700 border-amber-200';
          default: return 'bg-blue-100 text-blue-700 border-blue-200';
      }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto h-full overflow-y-auto">
       <h2 className="text-2xl font-bold text-slate-800 mb-6">Daily Objectives & Tasks</h2>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {/* Active Tasks */}
           <div className="space-y-4">
               <h3 className="font-semibold text-slate-600 flex items-center gap-2">
                   <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                   In Progress
               </h3>
               {state.tasks.filter(t => t.status !== 'Completed').map(task => (
                   <div key={task.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-4 items-start group">
                       <button 
                            onClick={() => toggleTaskStatus(task.id)}
                            className="mt-1 w-5 h-5 rounded border-2 border-slate-300 hover:border-primary-500 transition-colors"
                        ></button>
                       <div className="flex-1">
                           <div className="flex justify-between items-start">
                               <h4 className="font-medium text-slate-800">{task.title}</h4>
                               <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                                   {task.priority}
                               </span>
                           </div>
                           {task.description && <p className="text-sm text-slate-500 mt-1">{task.description}</p>}
                           {task.dueDate && (
                               <div className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                                   <i className="fa-regular fa-clock"></i> {task.dueDate}
                               </div>
                           )}
                       </div>
                   </div>
               ))}
               {state.tasks.filter(t => t.status !== 'Completed').length === 0 && (
                   <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-sm">
                       No pending tasks. You're all caught up!
                   </div>
               )}
           </div>

           {/* Completed */}
           <div className="space-y-4">
               <h3 className="font-semibold text-slate-600 flex items-center gap-2">
                   <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                   Completed
               </h3>
               <div className="opacity-60 hover:opacity-100 transition-opacity">
               {state.tasks.filter(t => t.status === 'Completed').map(task => (
                   <div key={task.id} className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex gap-3 items-center mb-2">
                       <button 
                            onClick={() => toggleTaskStatus(task.id)}
                            className="w-5 h-5 rounded bg-primary-500 border-primary-500 flex items-center justify-center text-white text-xs"
                        >
                            <i className="fa-solid fa-check"></i>
                        </button>
                       <div className="flex-1">
                           <h4 className="font-medium text-slate-600 line-through text-sm">{task.title}</h4>
                       </div>
                   </div>
               ))}
               </div>
           </div>
       </div>
    </div>
  );
};

export default TaskManager;
