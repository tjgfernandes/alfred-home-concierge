import React, { useState, useMemo } from 'react';
import { useAgent } from '../context/AppContext';
import { Meal } from '../types';

// --- Date Utility Helpers ---

const getStartOfWeek = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getWeekNumber = (d: Date) => {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return weekNo;
};

const addWeeks = (date: Date, weeks: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + 7 * weeks);
  return d;
};

const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

const getMonthName = (date: Date) => {
  return date.toLocaleString('default', { month: 'long' });
};

// --- Component ---

const MealPlanner: React.FC = () => {
  const { state, removeMeal } = useAgent();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Generate options for the week selector (+/- 8 weeks)
  const weekOptions = useMemo(() => {
    const options = [];
    const currentStart = getStartOfWeek(new Date());
    
    for (let i = -4; i <= 8; i++) {
      const d = addWeeks(currentStart, i);
      const weekNum = getWeekNumber(d);
      const year = d.getFullYear();
      const month = getMonthName(d);
      
      let label = `${year} - ${month} - Week ${weekNum}`;
      if (i === 0) label += " (Current Week)";
      
      options.push({
        value: d.toISOString(),
        label: label,
        isCurrent: i === 0
      });
    }
    return options;
  }, []);

  // Calculate the 7 days for the currently selected view
  const currentWeekDays = useMemo(() => {
    const start = getStartOfWeek(selectedDate);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push({
        name: d.toLocaleString('en-US', { weekday: 'long' }),
        dateString: formatDate(d),
        displayDate: d.toLocaleString('en-US', { month: 'numeric', day: 'numeric' }),
        fullDate: d
      });
    }
    return days;
  }, [selectedDate]);

  const isCurrentWeek = useMemo(() => {
    const now = getStartOfWeek(new Date());
    const selected = getStartOfWeek(selectedDate);
    return now.getTime() === selected.getTime();
  }, [selectedDate]);

  const getMealsForDay = (dayObj: { name: string, dateString: string }) => {
    return state.meals.filter(m => {
        // Match exact date (ISO string)
        if (m.day === dayObj.dateString) return true;
        
        // Match generic day name (e.g. "Monday") ONLY if we are viewing the current week
        // This handles legacy data or simple "add meal for monday" commands
        if (isCurrentWeek && m.day.toLowerCase() === dayObj.name.toLowerCase()) return true;
        
        return false;
    });
  };

  const handleWeekChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDate(new Date(e.target.value));
  };

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Weekly Meal Plan</h2>
            <p className="text-sm text-slate-500 mt-1">
                Ask the chat to "Plan meals for {currentWeekDays[0].name}"
            </p>
        </div>
        
        <div className="bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
            <select 
                value={getStartOfWeek(selectedDate).toISOString()} 
                onChange={handleWeekChange}
                className="bg-transparent text-sm font-medium text-slate-700 py-2 px-3 focus:outline-none cursor-pointer"
            >
                {weekOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {currentWeekDays.map(day => {
            const meals = getMealsForDay(day);
            const isToday = formatDate(new Date()) === day.dateString;

            return (
                <div key={day.dateString} className={`bg-white rounded-xl shadow-sm border ${isToday ? 'border-primary-400 ring-1 ring-primary-100' : 'border-slate-200'} flex flex-col h-full`}>
                    <div className={`p-3 border-b border-slate-100 rounded-t-xl font-semibold flex justify-between items-center ${isToday ? 'bg-primary-50 text-primary-800' : 'bg-slate-50 text-slate-700'}`}>
                        <div className="flex flex-col">
                            <span>{day.name}</span>
                            <span className="text-[10px] opacity-70 font-normal">{day.displayDate}</span>
                        </div>
                        <span className="text-xs font-normal text-slate-500 bg-white px-2 py-0.5 rounded-full border">{meals.length}</span>
                    </div>
                    <div className="p-3 space-y-3 flex-1 min-h-[140px]">
                        {meals.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300 text-sm italic">
                                <span className="opacity-50">No meals</span>
                            </div>
                        ) : (
                            meals.map(meal => (
                                <MealCard key={meal.id} meal={meal} onDelete={() => removeMeal(meal.id)} />
                            ))
                        )}
                    </div>
                </div>
            )
        })}
      </div>
    </div>
  );
};

const MealCard: React.FC<{ meal: Meal; onDelete: () => void }> = ({ meal, onDelete }) => (
    <div className="group relative bg-white border border-slate-100 rounded-lg p-3 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase font-bold text-primary-600 tracking-wider">{meal.type}</span>
            <button onClick={onDelete} className="text-slate-300 hover:text-red-400 transition-colors">
                <i className="fa-solid fa-times"></i>
            </button>
        </div>
        <h4 className="font-semibold text-slate-800 text-sm mb-1">{meal.name}</h4>
        <p className="text-xs text-slate-500 line-clamp-2 mb-2">{meal.description}</p>
        <div className="flex flex-wrap gap-1">
            {(meal.tags || []).map(tag => (
                <span key={tag} className="text-[10px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded">
                    {tag}
                </span>
            ))}
        </div>
    </div>
);

export default MealPlanner;