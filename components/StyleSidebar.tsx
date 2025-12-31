import React from 'react';
import { InvoiceStyle, ThemePreset } from '../types';
import { THEMES } from '../constants';
import { X, Save, Upload, Type, Palette, Layout, Home, Key, Scaling, Trash2 } from 'lucide-react';

interface StyleSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  style: InvoiceStyle;
  onUpdateStyle: (newStyle: InvoiceStyle) => void;
  onSaveJson: () => void;
  onLoadJson: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSaveCache: () => void;
  onGoHome: () => void;
  pdfApiKey: string;
  onUpdatePdfApiKey: (key: string) => void;
  onFactoryReset?: () => void;
}

export const StyleSidebar: React.FC<StyleSidebarProps> = ({ 
  isOpen, 
  onClose, 
  style, 
  onUpdateStyle, 
  onSaveJson, 
  onLoadJson,
  onSaveCache,
  onGoHome,
  pdfApiKey,
  onUpdatePdfApiKey,
  onFactoryReset
}) => {
  const updateField = (field: keyof InvoiceStyle, value: any) => {
    onUpdateStyle({ ...style, [field]: value });
  };

  const applyTheme = (preset: ThemePreset) => {
    onUpdateStyle({ ...style, ...preset.style });
  };

  return (
    <div 
      className={`fixed top-0 left-0 h-full w-80 backdrop-blur-xl bg-white/70 border-r border-white/20 shadow-2xl z-50 transition-transform duration-300 transform overflow-y-auto ${isOpen ? 'translate-x-0' : '-translate-x-full'} print:hidden`}
    >
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Styling & Tools</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200/50 text-gray-600 transition">
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="mb-6">
            <button 
                onClick={onGoHome}
                className="w-full py-3 bg-gray-900 text-white rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-black transition shadow-lg"
            >
                <Home size={18} /> Back to Home
            </button>
        </div>

        {/* API Config */}
        <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-100 shadow-sm">
            <h3 className="text-xs font-bold uppercase text-purple-700 mb-3 flex items-center gap-2">
                <Key size={14} /> PDF Integration
            </h3>
            <div className="space-y-2">
                <label className="text-xs text-gray-500">PDFShift API Key</label>
                <input 
                    type="password" 
                    value={pdfApiKey}
                    onChange={(e) => onUpdatePdfApiKey(e.target.value)}
                    placeholder="Enter API Key"
                    className="w-full bg-white border border-purple-200 rounded p-2 text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                />
                <p className="text-[10px] text-gray-400">Required for high-quality PDF export.</p>
            </div>
        </div>

        {/* Data Management */}
        <div className="mb-8 p-4 bg-white/50 rounded-xl border border-white/40 shadow-sm">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-3 flex items-center gap-2">
                <Save size={14} /> Data Management
            </h3>
            <div className="space-y-2">
                <button 
                    onClick={onSaveCache}
                    className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
                >
                    Save Invoice (Cache)
                </button>
                <div className="grid grid-cols-2 gap-2">
                    <button 
                        onClick={onSaveJson}
                        className="py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-900 transition"
                    >
                        Export JSON
                    </button>
                    <label className="py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition text-center cursor-pointer">
                        Import JSON
                        <input type="file" accept=".json" onChange={onLoadJson} className="hidden" />
                    </label>
                </div>
            </div>
            
            {onFactoryReset && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                    <button 
                        onClick={onFactoryReset}
                        className="w-full py-2 bg-red-100 text-red-600 rounded-lg text-xs font-bold hover:bg-red-200 transition flex items-center justify-center gap-2"
                    >
                        <Trash2 size={12} /> Factory Reset App Data
                    </button>
                </div>
            )}
        </div>

        {/* Themes */}
        <div className="mb-8">
            <h3 className="text-xs font-bold uppercase text-gray-400 mb-3 flex items-center gap-2">
                <Palette size={14} /> Preset Themes
            </h3>
            <div className="grid grid-cols-5 gap-2">
                {THEMES.map((theme) => (
                    <button
                        key={theme.name}
                        onClick={() => applyTheme(theme)}
                        title={theme.name}
                        className="w-full aspect-square rounded-full border-2 hover:scale-110 transition shadow-sm"
                        style={{ backgroundColor: theme.style.secondaryColor, borderColor: theme.style.primaryColor }}
                    />
                ))}
            </div>
        </div>

        {/* Typography */}
        <div className="mb-8 space-y-4">
             <h3 className="text-xs font-bold uppercase text-gray-400 mb-3 flex items-center gap-2">
                <Type size={14} /> Typography
            </h3>
            
            <div>
                <label className="text-xs text-gray-500 block mb-1">Font Family</label>
                <select 
                    value={style.fontFamily}
                    onChange={(e) => updateField('fontFamily', e.target.value)}
                    className="w-full bg-white/50 border border-gray-200 rounded p-2 text-sm focus:ring-2 focus:ring-blue-500"
                >
                    <option value="font-sans">Sans Serif (Inter)</option>
                    <option value="font-serif">Serif (Playfair)</option>
                    <option value="font-mono">Monospace (Fira)</option>
                </select>
            </div>
        </div>

        {/* Colors */}
        <div className="mb-8 space-y-4">
             <h3 className="text-xs font-bold uppercase text-gray-400 mb-3 flex items-center gap-2">
                <Palette size={14} /> Detailed Colors
            </h3>
            <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-600">Primary (Text)</label>
                    <div className="flex items-center gap-2">
                        <input 
                            type="color" 
                            value={style.primaryColor}
                            onChange={(e) => updateField('primaryColor', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-0"
                        />
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-600">Secondary (Blocks)</label>
                    <div className="flex items-center gap-2">
                        <input 
                            type="color" 
                            value={style.secondaryColor}
                            onChange={(e) => updateField('secondaryColor', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-0"
                        />
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <label className="text-sm text-gray-600">Accent (Headers)</label>
                    <div className="flex items-center gap-2">
                        <input 
                            type="color" 
                            value={style.accentColor}
                            onChange={(e) => updateField('accentColor', e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-0"
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* Logo & Layout */}
        <div className="mb-8 space-y-4">
             <h3 className="text-xs font-bold uppercase text-gray-400 mb-3 flex items-center gap-2">
                <Layout size={14} /> Layout & Assets
            </h3>
            
            <div>
                <label className="text-xs text-gray-500 block mb-1">Margins</label>
                <div className="flex bg-white/50 rounded p-1 border border-gray-200">
                    {['tight', 'comfortable', 'spacious'].map((m) => (
                        <button
                            key={m}
                            onClick={() => updateField('margins', m)}
                            className={`flex-1 text-xs py-1 rounded capitalize ${style.margins === m ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                 <label className="text-xs text-gray-500 block mb-1">
                     Content Scale ({((style.contentScale || 1) * 100).toFixed(0)}%)
                 </label>
                 <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">80%</span>
                    <input 
                        type="range" 
                        min="0.8" 
                        max="1.0" 
                        step="0.01"
                        value={style.contentScale || 1}
                        onChange={(e) => updateField('contentScale', parseFloat(e.target.value))}
                        className="w-full accent-blue-600"
                    />
                    <span className="text-xs text-gray-400">100%</span>
                 </div>
                 <p className="text-[10px] text-gray-400 mt-1">Shrink content to fit A4 page.</p>
            </div>

            <div>
                <label className="text-xs text-gray-500 block mb-1">Logo URL</label>
                <div className="flex gap-2">
                     <input 
                        type="text" 
                        value={style.logoUrl}
                        onChange={(e) => updateField('logoUrl', e.target.value)}
                        className="w-full bg-white/50 border border-gray-200 rounded p-2 text-xs focus:ring-2 focus:ring-blue-500"
                        placeholder="https://..."
                    />
                </div>
            </div>

            <div>
                 <label className="text-xs text-gray-500 block mb-1">Logo Size (px)</label>
                 <input 
                    type="range" 
                    min="20" 
                    max="150" 
                    value={style.logoSize}
                    onChange={(e) => updateField('logoSize', parseInt(e.target.value))}
                    className="w-full accent-blue-600"
                 />
            </div>
        </div>

      </div>
    </div>
  );
};