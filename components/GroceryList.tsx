import React from 'react';
import { useAgent } from '../context/AppContext';

const GroceryList: React.FC = () => {
  const { state, toggleGroceryItem, addGroceryItem, clearCheckedGroceries } = useAgent();
  const [newItem, setNewItem] = React.useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) {
      addGroceryItem(newItem);
      setNewItem('');
    }
  };

  const sortedGroceries = [...state.groceries].sort((a, b) => {
      if (a.checked === b.checked) return 0;
      return a.checked ? 1 : -1;
  });

  return (
    <div className="p-6 max-w-4xl mx-auto h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Grocery List</h2>
        <button 
            onClick={clearCheckedGroceries}
            className="text-sm text-red-500 hover:text-red-600 font-medium px-3 py-1 rounded hover:bg-red-50 transition-colors"
        >
            Clear Completed
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-6">
        <form onSubmit={handleAdd} className="p-4 border-b border-slate-100 flex gap-2">
            <input 
                type="text" 
                value={newItem}
                onChange={e => setNewItem(e.target.value)}
                placeholder="Add an item manually..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
            <button type="submit" className="bg-primary-600 text-white w-10 h-10 rounded-lg hover:bg-primary-700 transition-colors">
                <i className="fa-solid fa-plus"></i>
            </button>
        </form>
        
        <div className="divide-y divide-slate-100">
            {sortedGroceries.length === 0 ? (
                <div className="p-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 text-2xl">
                        <i className="fa-solid fa-basket-shopping"></i>
                    </div>
                    <p className="text-slate-500">Your list is empty.</p>
                    <p className="text-xs text-slate-400 mt-1">Ask Alfred to create a list from your meal plan.</p>
                </div>
            ) : (
                sortedGroceries.map(item => (
                    <div key={item.id} className={`p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors cursor-pointer ${item.checked ? 'bg-slate-50/50' : ''}`} onClick={() => toggleGroceryItem(item.id)}>
                        <div className={`
                            w-6 h-6 rounded border flex items-center justify-center transition-colors
                            ${item.checked ? 'bg-primary-500 border-primary-500 text-white' : 'border-slate-300 bg-white'}
                        `}>
                            {item.checked && <i className="fa-solid fa-check text-xs"></i>}
                        </div>
                        <span className={`flex-1 text-sm ${item.checked ? 'text-slate-400 line-through' : 'text-slate-700 font-medium'}`}>
                            {item.name}
                        </span>
                    </div>
                ))
            )}
        </div>
      </div>
    </div>
  );
};

export default GroceryList;