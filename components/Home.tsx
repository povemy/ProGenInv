import React, { useState, useMemo } from 'react';
import { SavedInvoice, InvoiceData, Vendor } from '../types';
import { Plus, Trash2, Search, MoreVertical, TrendingUp, DollarSign, Copy, MessageCircle, ArrowUpRight, DownloadCloud, UploadCloud, Users, Building, Edit2, CheckSquare, Save } from 'lucide-react';
import { formatDateSlash, formatCurrency } from '../utils';
import { BarChart, Bar, ResponsiveContainer, Cell } from 'recharts';
import { VendorModal } from './VendorModal';

interface HomeProps {
  invoices: SavedInvoice[];
  vendors: Vendor[];
  onCreateNew: () => void;
  onOpen: (invoice: SavedInvoice) => void;
  onDelete: (id: string) => void;
  onSavePlatform: () => void;
  onLoadPlatform: () => void; // Changed signature: no longer event based
  onSaveVendor: (vendor: Vendor) => void;
  onDeleteVendor: (id: string) => void;
  dbConnected: boolean;
  onSaveAs: () => void;
}

const calculateTotal = (data: InvoiceData) => {
  const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const subtotalLessDiscount = subtotal - data.financials.discountAmount;
  const taxAmount = subtotalLessDiscount * (data.financials.taxRate / 100);
  return subtotalLessDiscount + taxAmount + data.financials.shipping;
};

export const Home: React.FC<HomeProps> = ({ 
    invoices, 
    vendors,
    onCreateNew, 
    onOpen, 
    onDelete, 
    onSavePlatform, 
    onLoadPlatform,
    onSaveVendor,
    onDeleteVendor,
    dbConnected,
    onSaveAs
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Menu States
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [activeVendorMenuId, setActiveVendorMenuId] = useState<string | null>(null);
  const [showDbMenu, setShowDbMenu] = useState(false);
  
  // Vendor Modal States
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  // WhatsApp Hidden State (Session based "Mark as Done")
  const [hiddenWhatsAppIds, setHiddenWhatsAppIds] = useState<string[]>([]);

  // --- Insight Calculations ---
  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    let monthlyRevenue = 0;
    // Filter out Default Template for count
    let totalInvoicesCount = 0; 
    let totalRevenueAllTime = 0;

    const chartDataMap = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = d.toLocaleString('default', { month: 'short' });
        chartDataMap.set(key, 0);
    }

    invoices.forEach(inv => {
        // Exclude Default Template from Stats
        if (inv.id === 'default-001') return;

        totalInvoicesCount++;
        const invDate = new Date(inv.data.meta.date);
        const amount = calculateTotal(inv.data);
        
        totalRevenueAllTime += amount;

        if (invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear) {
            monthlyRevenue += amount;
        }

        const monthKey = invDate.toLocaleString('default', { month: 'short' });
        if (chartDataMap.has(monthKey) && invDate.getFullYear() === currentYear) { 
            chartDataMap.set(monthKey, (chartDataMap.get(monthKey) || 0) + amount);
        }
    });

    const chartData = Array.from(chartDataMap).map(([name, value]) => ({ name, value }));

    return { monthlyRevenue, totalInvoicesCount, totalRevenueAllTime, chartData };
  }, [invoices]);

  const filteredInvoices = invoices.filter(inv => 
    inv.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.data.meta.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.data.recipient.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // WhatsApp List: Exclude Default Template AND Hidden Items
  const whatsAppList = filteredInvoices
    .filter(inv => inv.id !== 'default-001')
    .filter(inv => !hiddenWhatsAppIds.includes(inv.id))
    .slice(0, 5);

  const handleWhatsappClick = (inv: SavedInvoice) => {
    const amount = calculateTotal(inv.data);
    const phone = inv.data.recipient.phone.replace(/\D/g, ''); 
    const text = encodeURIComponent(
        `Hi ${inv.data.recipient.company}, here is the invoice ${inv.data.meta.number} amounting to ${formatCurrency(amount, 'MYR')}. Please find the invoice attached. Thank you!`
    );
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  const handleMarkAsSent = (id: string) => {
    setHiddenWhatsAppIds(prev => [...prev, id]);
  };

  const closeMenu = () => {
    setActiveMenuId(null);
    setActiveVendorMenuId(null);
    setShowDbMenu(false);
  };

  const handleEditVendor = (v: Vendor) => {
    setEditingVendor(v);
    setIsVendorModalOpen(true);
    setActiveVendorMenuId(null);
  };

  const handleAddVendor = () => {
    setEditingVendor(null);
    setIsVendorModalOpen(true);
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 max-w-7xl mx-auto" onClick={closeMenu}>
      
      {/* --- Top Row --- */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
        {/* KPI 1 */}
        <div className="md:col-span-3 bg-white/30 backdrop-blur-xl border border-white/50 rounded-2xl p-5 shadow-lg flex flex-col justify-between h-36">
            <div className="flex items-center gap-2 text-gray-600 font-medium text-xs uppercase tracking-wider">
                <div className="p-1.5 bg-green-100/50 rounded-lg text-green-700"><DollarSign size={14} /></div>
                Total Revenue
            </div>
            <div>
                <span className="text-3xl font-bold text-gray-800">{formatCurrency(stats.totalRevenueAllTime, '')}</span>
                <span className="text-xs text-gray-500 ml-1">MYR</span>
            </div>
            <div className="text-xs text-gray-500 bg-white/40 p-1.5 rounded-lg w-fit">
              {stats.totalInvoicesCount} invoices generated
            </div>
        </div>

        {/* KPI 2 Chart */}
        <div className="md:col-span-6 bg-white/30 backdrop-blur-xl border border-white/50 rounded-2xl p-5 shadow-lg h-36 flex items-center relative overflow-hidden">
             <div className="absolute top-4 left-5 z-10">
                <div className="flex items-center gap-2 text-gray-600 font-medium text-xs uppercase tracking-wider">
                    <div className="p-1.5 bg-purple-100/50 rounded-lg text-purple-700"><TrendingUp size={14} /></div>
                    Last 6 Months
                </div>
                <div className="mt-1">
                    <span className="text-2xl font-bold text-gray-800">{formatCurrency(stats.monthlyRevenue, '')}</span>
                    <span className="text-xs text-gray-500 ml-1">this month</span>
                </div>
             </div>
             <div className="absolute bottom-0 right-0 w-2/3 h-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.chartData}>
                        <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                            {stats.chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === stats.chartData.length - 1 ? '#7c3aed' : '#e2e8f0'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
             </div>
        </div>

        {/* Actions */}
        <div className="md:col-span-3 flex flex-col gap-3 h-36">
             <button 
                onClick={(e) => { e.stopPropagation(); onCreateNew(); }}
                className="flex-1 bg-gray-900/90 backdrop-blur-md text-white rounded-xl flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl group border border-white/20 hover:scale-[1.02]"
            >
                <div className="p-2 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors">
                    <Plus size={20} />
                </div>
                <span className="font-medium text-sm">Create New</span>
            </button>
            
            {/* Database / Backup Controls */}
            <div className="flex gap-2 h-10 relative">
                {/* Save Button (Split Action) */}
                <div className="flex-1 flex rounded-lg shadow-lg overflow-hidden bg-blue-600/90 backdrop-blur-md border border-blue-400/30">
                    <button 
                        onClick={(e) => { e.stopPropagation(); onSavePlatform(); }}
                        className="flex-1 flex items-center justify-center gap-2 text-white hover:bg-blue-700 transition-all text-xs font-medium"
                        title={dbConnected ? "Save to linked Database File" : "Save Database"}
                    >
                         {dbConnected ? <Save size={14} /> : <DownloadCloud size={14} />} 
                         {dbConnected ? 'Save DB' : 'Backup'}
                    </button>
                    <div className="w-px bg-blue-800/50"></div>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setShowDbMenu(!showDbMenu); }}
                        className="px-2 text-white hover:bg-blue-700 transition-all flex items-center justify-center"
                    >
                        <MoreVertical size={12} />
                    </button>
                </div>

                {/* DB Menu Dropdown */}
                {showDbMenu && (
                    <div className="absolute top-11 left-0 w-40 bg-white/90 backdrop-blur-xl border border-white rounded-lg shadow-xl z-50 text-xs overflow-hidden">
                        <button 
                            onClick={(e) => { e.stopPropagation(); onSaveAs(); setShowDbMenu(false); }}
                            className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                        >
                            <DownloadCloud size={12} /> Save As...
                        </button>
                    </div>
                )}

                {/* Load Button (Direct Action) */}
                <button 
                    onClick={(e) => { e.stopPropagation(); onLoadPlatform(); }}
                    className="flex-1 bg-indigo-600/90 backdrop-blur-md text-white rounded-lg flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg text-xs font-medium border border-indigo-400/30"
                >
                    <UploadCloud size={14} /> 
                    {dbConnected ? 'Open DB' : 'Restore'}
                </button>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* --- Left Column: Invoices --- */}
        <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    Recent Invoices
                </h2>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input 
                        type="text" 
                        placeholder="Search..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 pr-4 py-1.5 bg-white/40 border border-white/60 rounded-lg text-sm focus:ring-2 focus:ring-purple-200 outline-none w-48 transition-all"
                    />
                </div>
            </div>

            <div className="bg-white/30 backdrop-blur-xl border border-white/60 rounded-2xl shadow-sm overflow-hidden min-h-[400px]">
                {filteredInvoices.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                        <Search size={24} className="mb-2 opacity-50" />
                        <span className="text-sm">No invoices found</span>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200/50">
                        {filteredInvoices.map((inv) => {
                             const totalAmount = calculateTotal(inv.data);
                             return (
                                <div key={inv.id} className="group flex items-center justify-between p-4 hover:bg-white/40 transition-colors cursor-pointer" onClick={() => onOpen(inv)}>
                                    <div className="flex items-center gap-4">
                                        <div 
                                            className="w-1.5 h-10 rounded-full" 
                                            style={{ background: inv.style.secondaryColor }}
                                        ></div>
                                        <div>
                                            <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                                                {inv.name}
                                                {inv.id === 'default-001' && (
                                                    <span className="px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 text-[10px] uppercase font-bold tracking-wide">Template</span>
                                                )}
                                            </h4>
                                            <p className="text-xs text-gray-500">{inv.data.recipient.company} • {inv.data.meta.number}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <p className="font-bold text-gray-700 text-sm">{formatCurrency(totalAmount, '')}</p>
                                            <p className="text-[10px] text-gray-400">{formatDateSlash(inv.data.meta.date)}</p>
                                        </div>
                                        
                                        <div className="relative">
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveMenuId(activeMenuId === inv.id ? null : inv.id);
                                                    setActiveVendorMenuId(null);
                                                }}
                                                className="p-1.5 hover:bg-black/5 rounded-lg text-gray-400 hover:text-gray-600 transition"
                                            >
                                                <MoreVertical size={16} />
                                            </button>
                                            {activeMenuId === inv.id && (
                                                <div className="absolute right-0 top-8 w-32 bg-white/90 backdrop-blur-xl border border-white rounded-lg shadow-xl z-50 overflow-hidden text-xs">
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); onOpen(inv); setActiveMenuId(null); }}
                                                        className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                                    >
                                                        <Copy size={12} /> Open
                                                    </button>
                                                    <div className="h-px bg-gray-100"></div>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); onDelete(inv.id); setActiveMenuId(null); }}
                                                        className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 flex items-center gap-2"
                                                    >
                                                        <Trash2 size={12} /> Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                             );
                        })}
                    </div>
                )}
            </div>
        </div>

        {/* --- Right Column: Vendors & WhatsApp --- */}
        <div className="lg:col-span-1 space-y-8">
             
             {/* Vendors Section */}
             <div>
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-purple-700">
                        <Users size={18} className="fill-purple-600/20" />
                        <h2 className="text-lg font-bold text-gray-800">Vendors / Clients</h2>
                    </div>
                    <button 
                        onClick={handleAddVendor}
                        className="text-xs bg-purple-100 hover:bg-purple-200 text-purple-700 font-bold px-2 py-1 rounded-lg transition"
                    >
                        + Register
                    </button>
                 </div>
                 
                 <div className="bg-purple-50/40 backdrop-blur-xl border border-purple-100/60 rounded-2xl p-4 shadow-sm max-h-[300px] overflow-y-auto custom-scrollbar">
                     <div className="space-y-2 pb-32">
                        {vendors.length === 0 ? (
                            <p className="text-xs text-center text-gray-400 py-4">No registered vendors.</p>
                        ) : (
                            vendors.map(v => (
                                <div key={v.id} className="bg-white/60 p-3 rounded-xl border border-white/50 flex justify-between items-center shadow-sm group relative">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <Building size={14} className="text-purple-400 shrink-0" />
                                        <div className="truncate text-xs font-bold text-gray-700">{v.company}</div>
                                    </div>
                                    
                                    {/* 3-Dot Menu for Vendors */}
                                    <div className="relative">
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveVendorMenuId(activeVendorMenuId === v.id ? null : v.id);
                                                setActiveMenuId(null);
                                            }}
                                            className="p-1 hover:bg-purple-100 rounded text-purple-400 hover:text-purple-700"
                                        >
                                            <MoreVertical size={14} />
                                        </button>

                                        {activeVendorMenuId === v.id && (
                                            <div className="absolute right-0 top-6 w-28 bg-white/90 backdrop-blur-xl border border-white rounded-lg shadow-xl z-50 overflow-hidden text-xs">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleEditVendor(v); }}
                                                    className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                                >
                                                    <Edit2 size={12} /> Edit
                                                </button>
                                                <div className="h-px bg-gray-100"></div>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); onDeleteVendor(v.id); setActiveVendorMenuId(null); }}
                                                    className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 flex items-center gap-2"
                                                >
                                                    <Trash2 size={12} /> Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                     </div>
                 </div>
             </div>

             {/* WhatsApp Section */}
             <div>
                 <div className="flex items-center gap-2 mb-4 text-green-700">
                    <MessageCircle size={18} className="fill-green-600/20" />
                    <h2 className="text-lg font-bold text-gray-800">WhatsApp</h2>
                 </div>

                 <div className="bg-green-50/40 backdrop-blur-xl border border-green-100/60 rounded-2xl p-4 shadow-sm max-h-[300px] overflow-y-auto custom-scrollbar">
                    <div className="space-y-3">
                        {whatsAppList.length === 0 ? (
                            <p className="text-xs text-center text-gray-400 py-4">No recent invoices to send.</p>
                        ) : (
                            whatsAppList.map(inv => {
                                const amount = calculateTotal(inv.data);
                                return (
                                    <div key={inv.id} className="bg-white/60 p-3 rounded-xl border border-white/50 flex justify-between items-center shadow-sm hover:shadow-md transition-all">
                                        <div className="flex items-center gap-2">
                                            {/* Dismiss Checkbox */}
                                            <div className="relative flex items-center">
                                                <input 
                                                    type="checkbox"
                                                    onChange={(e) => {
                                                        if(e.target.checked) handleMarkAsSent(inv.id);
                                                    }}
                                                    className="peer appearance-none w-4 h-4 border border-gray-300 rounded bg-white checked:bg-gray-400 checked:border-transparent cursor-pointer transition-colors"
                                                />
                                                <CheckSquare size={10} className="text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-0 peer-checked:opacity-100" />
                                            </div>

                                            <div>
                                                <div className="font-bold text-gray-800 text-xs truncate max-w-[100px]">{inv.data.recipient.company}</div>
                                                <div className="text-[10px] text-gray-500">{inv.data.meta.date.substring(0, 7)} • {formatCurrency(amount, '')}</div>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => handleWhatsappClick(inv)}
                                            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg shadow-green-200 shadow-lg transition-all flex items-center gap-1 text-[10px] font-bold"
                                        >
                                            <ArrowUpRight size={14} /> Send
                                        </button>
                                    </div>
                                )
                            })
                        )}
                    </div>
                 </div>
             </div>
        </div>

      </div>

      <VendorModal 
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
        onSave={onSaveVendor}
        initialData={editingVendor}
      />
    </div>
  );
};