import React from 'react';
import { FileText, X } from 'lucide-react';

interface ReceiptPreviewProps {
  file: File;
  previewUrl: string;
  onClear: () => void;
}

const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({ file, previewUrl, onClear }) => {
  const isPdf = file.type === 'application/pdf';

  return (
    <div className="relative group bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-700 h-[600px] flex items-center justify-center">
      <button 
        onClick={onClear}
        className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
        title="Remove file"
      >
        <X className="w-5 h-5" />
      </button>

      {isPdf ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-300">
          <iframe 
            src={`${previewUrl}#toolbar=0&navpanes=0`} 
            className="w-full h-full"
            title="PDF Preview"
          />
        </div>
      ) : (
        <img 
          src={previewUrl} 
          alt="Receipt Preview" 
          className="w-full h-full object-contain bg-slate-800"
        />
      )}
      
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
        <div className="flex items-center gap-3 text-white">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
            {isPdf ? <FileText className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
          </div>
          <div>
            <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
            <p className="text-xs text-white/70">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPreview;