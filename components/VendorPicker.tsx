import React, { useState } from 'react';
import { X, Search, Building, User } from 'lucide-react';
import { Vendor } from '../types';

interface VendorPickerProps {
  isOpen: boolean;
  onClose: () => void;
  vendors: Vendor[];
  onSelect: (vendor: Vendor) => void;
}

export const VendorPicker: React.FC<VendorPickerProps> = ({ isOpen, onClose, vendors, onSelect }) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filtered = vendors.filter(v => 
    v.company.toLowerCase().includes(search.toLowerCase()) || 
    v.attn.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 border border-white/20 h-[500px] flex flex-col">
        
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">Select Vendor</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input 
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Search vendors..."
                autoFocus
            />
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            {filtered.length === 0 ? (
                <div className="text-center text-gray-400 py-10">No vendors found.</div>
            ) : (
                filtered.map(vendor => (
                    <button 
                        key={vendor.id}
                        onClick={() => { onSelect(vendor); onClose(); }}
                        className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-purple-200 hover:bg-purple-50 transition flex flex-col gap-1 group"
                    >
                        <div className="flex items-center gap-2 font-bold text-gray-800 group-hover:text-purple-700">
                            <Building size={14} /> {vendor.company}
                        </div>
                        {vendor.attn && (
                            <div className="flex items-center gap-2 text-xs text-gray-500 ml-0.5">
                                <User size={12} /> {vendor.attn}
                            </div>
                        )}
                    </button>
                ))
            )}
        </div>

      </div>
    </div>
  );
};