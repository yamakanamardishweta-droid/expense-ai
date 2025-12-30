import React, { useState } from 'react';
import { ExpenseData, ExpenseCategory } from '../types';
import { 
  CheckCircle, 
  AlertTriangle, 
  Calendar, 
  DollarSign, 
  Building2, 
  Tag, 
  Receipt,
  AlertOctagon,
  Copy,
  Check,
  Download,
  Printer,
  FileSpreadsheet,
  FileJson,
  Percent
} from 'lucide-react';

interface AnalysisResultProps {
  data: ExpenseData;
}

const CategoryBadge: React.FC<{ category: string }> = ({ category }) => {
  const colors: Record<string, string> = {
    [ExpenseCategory.Travel]: "bg-blue-100 text-blue-700 border-blue-200",
    [ExpenseCategory.Meals]: "bg-orange-100 text-orange-700 border-orange-200",
    [ExpenseCategory.OfficeSupplies]: "bg-green-100 text-green-700 border-green-200",
    [ExpenseCategory.Software]: "bg-purple-100 text-purple-700 border-purple-200",
    [ExpenseCategory.Utilities]: "bg-yellow-100 text-yellow-700 border-yellow-200",
    [ExpenseCategory.Uncategorized]: "bg-gray-100 text-gray-700 border-gray-200",
    [ExpenseCategory.Marketing]: "bg-pink-100 text-pink-700 border-pink-200",
    [ExpenseCategory.Legal]: "bg-red-100 text-red-700 border-red-200",
    [ExpenseCategory.Inventory]: "bg-indigo-100 text-indigo-700 border-indigo-200",
  };

  const style = colors[category] || colors[ExpenseCategory.Uncategorized];

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${style}`}>
      {category}
    </span>
  );
};

const AnalysisResult: React.FC<AnalysisResultProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'json'>('details');
  const [copied, setCopied] = useState(false);

  const copyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportCSV = () => {
    const headers = ['Vendor', 'Date', 'Total', 'Currency', 'Category', 'Tax'];
    const row = [data.vendor_name, data.date, data.total_amount, data.currency, data.category, data.tax_amount || 0];
    const csvContent = [headers.join(','), row.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `expense_${data.vendor_name.replace(/\s+/g, '_')}_${data.date}.csv`);
    link.click();
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `expense_${data.vendor_name.replace(/\s+/g, '_')}_${data.date}.json`);
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (val: number) => {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: data.currency || 'USD' }).format(val);
    } catch {
      return `${data.currency} ${val.toFixed(2)}`;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col h-[600px] print:h-auto print:shadow-none print:border-none">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            Analysis Complete
          </h2>
          <p className="text-slate-500 text-sm mt-1">AI has successfully extracted the data.</p>
        </div>
        <div className="flex bg-slate-200 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'details' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'json' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Raw JSON
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 scroll-smooth print:overflow-visible">
        {activeTab === 'details' ? (
          <div className="space-y-8">
            
            {/* Top Level Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 text-xs uppercase font-bold mb-1">
                  <Building2 className="w-3 h-3" /> Vendor
                </div>
                <div className="font-semibold text-slate-900 truncate" title={data.vendor_name}>{data.vendor_name}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 text-xs uppercase font-bold mb-1">
                  <Calendar className="w-3 h-3" /> Date
                </div>
                <div className="font-semibold text-slate-900">{data.date}</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                <div className="flex items-center gap-2 text-emerald-600 text-xs uppercase font-bold mb-1">
                  <DollarSign className="w-3 h-3" /> Total
                </div>
                <div className="font-bold text-emerald-700 text-lg">
                  {formatCurrency(data.total_amount)}
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 text-xs uppercase font-bold mb-1">
                  <Percent className="w-3 h-3" /> Tax
                </div>
                <div className="font-semibold text-slate-900">
                  {data.tax_amount !== null ? formatCurrency(data.tax_amount) : '0.00'}
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2 text-slate-500 text-xs uppercase font-bold mb-1">
                  <Tag className="w-3 h-3" /> Category
                </div>
                <div><CategoryBadge category={data.category} /></div>
              </div>
            </div>

            {/* Insight & Anomalies */}
            <div className="grid gap-4 print:hidden">
              {data.anomalies && data.anomalies.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                  <h3 className="text-red-800 font-semibold text-sm flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4" />
                    Anomalies Detected
                  </h3>
                  <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                    {data.anomalies.map((anomaly, idx) => (
                      <li key={idx}>{anomaly}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <h3 className="text-blue-800 font-semibold text-sm flex items-center gap-2 mb-2">
                  <AlertOctagon className="w-4 h-4" />
                  Spending Insight
                </h3>
                <p className="text-sm text-blue-700 italic">
                  "{data.spending_insight}"
                </p>
              </div>
            </div>

            {/* Line Items */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-slate-400" />
                Line Items
              </h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm text-left text-slate-600">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                    <tr>
                      <th className="px-6 py-3">Description</th>
                      <th className="px-6 py-3 text-right">Qty</th>
                      <th className="px-6 py-3 text-right">Unit Price</th>
                      <th className="px-6 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.line_items.map((item, index) => (
                      <tr key={index} className="bg-white border-b hover:bg-slate-50 last:border-0">
                        <td className="px-6 py-4 font-medium text-slate-900">{item.description}</td>
                        <td className="px-6 py-4 text-right">{item.quantity ?? '-'}</td>
                        <td className="px-6 py-4 text-right">{item.unit_price ? item.unit_price.toFixed(2) : '-'}</td>
                        <td className="px-6 py-4 text-right font-semibold">
                          {item.total ? item.total.toFixed(2) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {(data.tax_amount !== null || data.total_amount) && (
                     <tfoot className="bg-slate-50 text-slate-700 font-medium">
                      {data.tax_amount !== null && (
                        <tr>
                          <td colSpan={3} className="px-6 py-3 text-right">Tax ({data.currency})</td>
                          <td className="px-6 py-3 text-right">{data.tax_amount.toFixed(2)}</td>
                        </tr>
                      )}
                      <tr className="border-t">
                        <td colSpan={3} className="px-6 py-3 text-right font-bold">Total ({data.currency})</td>
                        <td className="px-6 py-3 text-right font-bold">{data.total_amount.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            {/* Export Toolbar */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100 print:hidden">
              <button 
                onClick={exportCSV}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium"
              >
                <FileSpreadsheet className="w-4 h-4" /> Export CSV
              </button>
              <button 
                onClick={exportJSON}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors text-sm font-medium"
              >
                <FileJson className="w-4 h-4" /> Export JSON
              </button>
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Printer className="w-4 h-4" /> Print PDF
              </button>
            </div>

          </div>
        ) : (
          <div className="relative h-full">
            <button
              onClick={copyJson}
              className="absolute top-2 right-2 bg-slate-200 hover:bg-slate-300 text-slate-700 p-2 rounded-md transition-colors"
              title="Copy JSON"
            >
              {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            </button>
            <pre className="bg-slate-900 text-slate-50 p-6 rounded-lg overflow-auto text-xs h-full font-mono leading-relaxed">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisResult;