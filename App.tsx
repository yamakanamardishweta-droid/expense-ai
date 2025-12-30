
import React, { useState, useEffect } from 'react';
import UploadZone from './components/UploadZone';
import ReceiptPreview from './components/ReceiptPreview';
import AnalysisResult from './components/AnalysisResult';
import HistoryDashboard from './components/HistoryDashboard';
import { analyzeExpenseFile } from './services/geminiService';
import { AnalysisState, ExpenseData } from './types';
// Fix: Added missing AlertTriangle import
import { ScanLine, PieChart, ShieldCheck, Loader2, History, Plus, AlertTriangle } from 'lucide-react';

const STORAGE_KEY = 'expense_ai_history';

const App: React.FC = () => {
  const [state, setState] = useState<AnalysisState>({
    status: 'idle',
    data: null,
    error: null,
    file: null,
    previewUrl: null,
    history: []
  });

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(saved) }));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history));
  }, [state.history]);

  const handleFileSelect = async (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    setState(prev => ({
      ...prev,
      file,
      previewUrl,
      status: 'analyzing',
      error: null,
      data: null
    }));

    try {
      const data: ExpenseData = await analyzeExpenseFile(file);
      // Ensure unique ID and timestamp for history
      const record = { 
        ...data, 
        id: crypto.randomUUID(), 
        timestamp: Date.now() 
      };

      setState(prev => ({
        ...prev,
        status: 'complete',
        data: record,
        history: [record, ...prev.history]
      }));
    } catch (err: any) {
      console.error(err);
      setState(prev => ({
        ...prev,
        status: 'error',
        error: err.message || "Failed to analyze the document. Please try again."
      }));
    }
  };

  const handleClear = () => {
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    setState(prev => ({
      ...prev,
      status: 'idle',
      data: null,
      error: null,
      file: null,
      previewUrl: null
    }));
  };

  const handleSelectHistorical = (item: ExpenseData) => {
    setState(prev => ({
      ...prev,
      status: 'complete',
      data: item,
      file: null, // Clear file since it's historical
      previewUrl: null
    }));
  };

  const handleDeleteHistory = (id: string) => {
    setState(prev => ({
      ...prev,
      history: prev.history.filter(h => h.id !== id),
      // If we are viewing the deleted one, go back to history list
      status: prev.data?.id === id ? 'history' : prev.status
    }));
  };

  const toggleHistory = () => {
    setState(prev => ({
      ...prev,
      status: prev.status === 'history' ? 'idle' : 'history'
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setState(prev => ({ ...prev, status: 'idle', data: null }))}>
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                <ScanLine className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">ExpenseAI</span>
            </div>
            
            <div className="flex items-center gap-4">
               <button 
                onClick={toggleHistory}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  state.status === 'history' 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <History className="w-4 h-4" /> 
                <span className="hidden sm:inline">History</span>
              </button>
              
              <button 
                onClick={() => setState(prev => ({ ...prev, status: 'idle', data: null }))}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all text-sm font-medium shadow-sm"
              >
                <Plus className="w-4 h-4" /> 
                <span className="hidden sm:inline">New Scan</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {state.status === 'idle' && (
          <div className="animate-fade-in">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
                Turn Receipts into <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Actionable Data</span>
              </h1>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Snap a photo or upload an invoice. AI extracts vendor details, currencies, and line items instantly.
              </p>
            </div>
            
            <UploadZone 
              onFileSelect={handleFileSelect} 
              // Fix: Cast status to string to prevent "no overlap" error due to block-level type narrowing
              isProcessing={(state.status as string) === 'analyzing'} 
            />

            {state.history.length > 0 && (
              <div className="mt-16">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-blue-500" /> Recent Activity
                </h3>
                <HistoryDashboard 
                  history={state.history.slice(0, 5)} 
                  onSelect={handleSelectHistorical}
                  onDelete={handleDeleteHistory}
                />
                <button 
                  onClick={toggleHistory}
                  className="mt-6 w-full py-3 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-100 font-medium transition-colors"
                >
                  View All History
                </button>
              </div>
            )}
          </div>
        )}

        {state.status === 'history' && (
          <div className="animate-fade-in">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-900">Your Archive</h1>
              <p className="text-slate-500">Every receipt you've ever scanned, kept secure in your browser.</p>
            </div>
            <HistoryDashboard 
              history={state.history} 
              onSelect={handleSelectHistorical}
              onDelete={handleDeleteHistory}
            />
          </div>
        )}

        {/* Workspace: Split View for Analysis */}
        {(state.status !== 'idle' && state.status !== 'history') && (
          <div className="grid lg:grid-cols-2 gap-8 items-start animate-fade-in print:block">
            
            {/* Left Col: Preview (Hidden in Print or if no file) */}
            <div className="space-y-4 print:hidden">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-700">Document Source</h3>
                {state.file && (
                   <button 
                   onClick={handleClear}
                   className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                 >
                   Upload Different
                 </button>
                )}
              </div>
              {state.previewUrl && state.file ? (
                <ReceiptPreview 
                  file={state.file} 
                  previewUrl={state.previewUrl} 
                  onClear={handleClear}
                />
              ) : (
                <div className="h-[600px] bg-slate-100 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center p-8 text-slate-400">
                   <div className="bg-slate-200 p-4 rounded-full mb-4">
                     <ShieldCheck className="w-10 h-10" />
                   </div>
                   <p className="max-w-[200px]">Original document preview is only available for the current session's upload.</p>
                </div>
              )}
            </div>

            {/* Right Col: Results / States */}
            <div className="space-y-4 print:w-full">
               <h3 className="font-semibold text-slate-700 print:hidden">Analysis Results</h3>
               
               {state.status === 'analyzing' && (
                 <div className="h-[600px] bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col items-center justify-center text-center p-8">
                   <div className="relative mb-6">
                     <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
                     <div className="relative bg-blue-50 p-4 rounded-full">
                       <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                     </div>
                   </div>
                   <h3 className="text-xl font-bold text-slate-800 mb-2">Analyzing...</h3>
                   <p className="text-slate-500 max-w-xs">
                     Our AI is performing deep multimodal extraction. This usually takes 5-10 seconds.
                   </p>
                 </div>
               )}

               {state.status === 'error' && (
                 <div className="h-[600px] bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col items-center justify-center text-center p-8">
                   <div className="bg-red-50 p-4 rounded-full mb-4 text-red-500">
                     <AlertTriangle className="w-10 h-10" />
                   </div>
                   <h3 className="text-lg font-bold text-red-700 mb-2">Analysis Failed</h3>
                   <p className="text-slate-600 max-w-xs mb-6">{state.error}</p>
                   <button 
                     onClick={() => setState(prev => ({ ...prev, status: 'idle' }))}
                     className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                   >
                     Try Another File
                   </button>
                 </div>
               )}

               {state.status === 'complete' && state.data && (
                 <AnalysisResult data={state.data} />
               )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
