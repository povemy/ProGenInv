import React, { useState, useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface SaveDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  defaultName: string;
  existingNames: string[];
}

export const SaveDialog: React.FC<SaveDialogProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  defaultName,
  existingNames 
}) => {
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(defaultName);
    setError(null);
  }, [defaultName, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!name.trim()) {
      setError("Name cannot be empty");
      return;
    }
    
    // We pass the name back to parent. Parent handles "overwrite" confirmation if needed.
    onSave(name.trim());
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-white/20">
        
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Save Invoice</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Invoice Name</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g. Invoice #261025-RSH"
            autoFocus
          />
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          
          {existingNames.includes(name.trim()) && !error && (
            <p className="text-amber-600 text-sm mt-2 flex items-center gap-1">
              <AlertTriangle size={14} /> Warning: File with this name already exists.
            </p>
          )}
        </div>

        <div className="flex gap-3 justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
          >
            {existingNames.includes(name.trim()) ? 'Overwrite' : 'Save'}
          </button>
        </div>

      </div>
    </div>
  );
};