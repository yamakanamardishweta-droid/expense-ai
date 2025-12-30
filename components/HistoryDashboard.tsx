import React from 'react';
import { ExpenseData } from '../types';
import { Building2, Calendar, ChevronRight, Trash2, PieChart } from 'lucide-react';

interface HistoryDashboardProps {
  history: ExpenseData[];
  onSelect: (data: ExpenseData) => void;
  onDelete: (id: string) => void;
}

const HistoryDashboard: React.FC<HistoryDashboardProps> = ({ history, onSelect, onDelete }) => {
  if (history.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
        <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
          <PieChart className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-semibold text-slate-800">No History Yet</h3>
        <p className="text-slate-500 max-w-xs mx-auto">Upload your first receipt to start tracking your expenses.</p>
      </div>
    );
  }

  const formatCurrency = (val: number, currency: string) => {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(val);
    } catch {
      return `${currency} ${val.toFixed(2)}`;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          Receipt History
        </h2>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{history.length} Saved</span>
      </div>
      <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
        {history.sort((a, b) => b.timestamp - a.timestamp).map((item) => (
          <div key={item.id} className="group flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onSelect(item)}>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 font-bold shrink-0">
              {item.vendor_name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-semibold text-slate-900 truncate pr-2">{item.vendor_name}</h4>
                <div className="font-bold text-slate-900">{formatCurrency(item.total_amount, item.currency)}</div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {item.date}</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{item.category}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item.id);
                }}
                className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                title="Delete Record"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryDashboard;