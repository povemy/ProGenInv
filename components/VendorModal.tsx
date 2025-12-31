import React, { useState, useEffect } from 'react';
import { X, Save, User, Building, MapPin, Phone, Mail } from 'lucide-react';
import { Vendor } from '../types';

interface VendorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vendor: Vendor) => void;
  initialData?: Vendor | null;
}

export const VendorModal: React.FC<VendorModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [vendor, setVendor] = useState<Vendor>({
    id: '',
    company: '',
    attn: '',
    address: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setVendor(initialData);
      } else {
        setVendor({
          id: Date.now().toString(),
          company: '',
          attn: '',
          address: '',
          phone: '',
          email: ''
        });
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(vendor);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 border border-white/20">
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Building className="text-purple-600" size={24} />
            {initialData ? 'Edit Vendor' : 'Register New Vendor'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Company Name</label>
                <div className="relative">
                    <Building className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input 
                        required
                        type="text"
                        value={vendor.company}
                        onChange={e => setVendor({...vendor, company: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                        placeholder="e.g. RS Heritage Catering"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Attn (Contact Person)</label>
                <div className="relative">
                    <User className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input 
                        type="text"
                        value={vendor.attn}
                        onChange={e => setVendor({...vendor, attn: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                        placeholder="e.g. Mr. Remy"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Address</label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <textarea 
                        value={vendor.address}
                        onChange={e => setVendor({...vendor, address: e.target.value})}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition min-h-[80px]"
                        placeholder="Full billing address..."
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone (WhatsApp)</label>
                    <div className="relative">
                        <Phone className="absolute left-3 top-2.5 text-gray-400" size={16} />
                        <input 
                            type="text"
                            value={vendor.phone}
                            onChange={e => setVendor({...vendor, phone: e.target.value})}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                            placeholder="6012..."
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-2.5 text-gray-400" size={16} />
                        <input 
                            type="email"
                            value={vendor.email}
                            onChange={e => setVendor({...vendor, email: e.target.value})}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition"
                            placeholder="email@example.com"
                        />
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <button 
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition"
                >
                    Cancel
                </button>
                <button 
                    type="submit"
                    className="px-6 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition shadow-lg shadow-purple-500/30 flex items-center gap-2"
                >
                    <Save size={18} /> Save Vendor
                </button>
            </div>
        </form>

      </div>
    </div>
  );
};