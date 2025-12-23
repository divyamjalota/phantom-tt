import React, { useRef, useState } from 'react';
import { Upload, X, FileImage } from 'lucide-react';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
}

export const Dropzone = ({ onFileSelect, selectedFile }: DropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSet(e.dataTransfer.files[0]);
    }
  };

  const validateAndSet = (file: File) => {
    if (file.type.startsWith('image/')) {
      onFileSelect(file);
    } else {
      alert('Only image files are supported');
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  if (selectedFile) {
    return (
      <div className="relative group">
        <div className="h-40 w-full rounded-2xl bg-slate-800/50 border-2 border-slate-700/50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
          {/* Simple Image Preview */}
          <div className="z-10 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                <FileImage className="w-6 h-6" />
            </div>
            <div className="text-center">
                <p className="text-sm font-medium text-slate-200 truncate max-w-[200px]">{selectedFile.name}</p>
                <p className="text-xs text-slate-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          
          <button 
            onClick={(e) => {
                e.stopPropagation();
                // Logic to clear file would go here or be passed from parent
                // For now we assume parent handles state updates that would unmount this view
            }}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-700 text-slate-400 hover:text-white hover:bg-slate-600 transition-colors z-20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`
        h-40 w-full rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-3 group
        ${isDragOver 
          ? 'border-blue-500 bg-blue-500/10' 
          : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/50'
        }
      `}
    >
      <input
        type="file"
        ref={inputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && validateAndSet(e.target.files[0])}
      />
      <div className={`
        w-12 h-12 rounded-full flex items-center justify-center transition-colors duration-200
        ${isDragOver ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-blue-400'}
      `}>
        <Upload className="w-6 h-6" />
      </div>
      <div className="text-center">
        <p className={`text-sm font-medium transition-colors ${isDragOver ? 'text-blue-400' : 'text-slate-300'}`}>
          Click or drop image
        </p>
        <p className="text-xs text-slate-500 mt-1">Supports JPG, PNG, WEBP</p>
      </div>
    </div>
  );
};