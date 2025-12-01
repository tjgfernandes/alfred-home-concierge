import React from 'react';
import { useAgent } from '../context/AppContext';

const MemoryProfile: React.FC = () => {
  const { state } = useAgent();

  return (
    <div className="p-6 max-w-3xl mx-auto h-full overflow-y-auto">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">My Profile & Memory</h2>
        <p className="text-slate-500 mb-8">This is what Alfred remembers about you to provide better suggestions.</p>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
                <i className="fa-solid fa-brain text-9xl"></i>
            </div>
            
            <h3 className="font-semibold text-primary-700 mb-4 flex items-center gap-2">
                <i className="fa-solid fa-database"></i> Long Term Context
            </h3>
            
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-slate-700 whitespace-pre-line leading-relaxed text-sm">
                {state.userPreferences || "No memories stored yet. Chat with Alfred to build your profile!"}
            </div>

            <div className="mt-6 flex gap-4 text-xs text-slate-400">
                <div className="flex items-center gap-1">
                    <i className="fa-solid fa-shield-halved"></i>
                    Stored locally
                </div>
                <div className="flex items-center gap-1">
                    <i className="fa-solid fa-bolt"></i>
                    Updated automatically via Chat
                </div>
            </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-teal-50 rounded-xl p-4 border border-teal-100">
                <h4 className="font-semibold text-teal-800 mb-2 text-sm">System Status</h4>
                <div className="space-y-2 text-xs text-teal-700">
                    <div className="flex justify-between">
                        <span>Total Meals Logged:</span>
                        <span className="font-bold">{state.meals.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Active Tasks:</span>
                        <span className="font-bold">{state.tasks.length}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default MemoryProfile;