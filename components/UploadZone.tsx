import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, AlertCircle, Camera } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessing) setIsDragging(true);
  }, [isProcessing]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndSelect = (file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError("Unsupported file type. Please upload JPG, PNG, WEBP, or PDF.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError("File is too large. Maximum size is 10MB.");
      return;
    }
    setError(null);
    onFileSelect(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect, isProcessing]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ease-in-out
          flex flex-col items-center justify-center text-center cursor-pointer
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 scale-[1.01]' 
            : 'border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50'}
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          id="file-upload"
          type="file"
          className="hidden"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleFileInput}
          disabled={isProcessing}
        />
        <input
          id="camera-upload"
          type="file"
          className="hidden"
          accept="image/*"
          capture="environment"
          onChange={handleFileInput}
          disabled={isProcessing}
        />
        
        <div className="bg-blue-100 p-4 rounded-full mb-4">
          <UploadCloud className={`w-8 h-8 text-blue-600 ${isProcessing ? 'animate-pulse' : ''}`} />
        </div>
        
        <h3 className="text-lg font-semibold text-slate-800 mb-2">
          {isProcessing ? 'Analyzing Document...' : 'Upload Receipt or Invoice'}
        </h3>
        <p className="text-slate-500 text-sm mb-6 max-w-xs">
          Drag & drop your file here, or use the buttons below.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => document.getElementById('file-upload')?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
          >
            <ImageIcon className="w-4 h-4" /> Browse Files
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => document.getElementById('camera-upload')?.click()}
            className="flex md:hidden items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors shadow-sm disabled:opacity-50"
          >
            <Camera className="w-4 h-4" /> Take Photo
          </button>
        </div>
        
        <div className="mt-6 flex gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Images</span>
          <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PDF Documents</span>
        </div>

        {error && (
          <div className="mt-4 bg-red-50 text-red-600 text-sm py-2 px-4 rounded-lg flex items-center justify-center gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadZone;