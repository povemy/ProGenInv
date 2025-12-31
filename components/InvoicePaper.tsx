import React, { useState } from 'react';
import { InvoiceData, InvoiceStyle, Vendor } from '../types';
import { EditableField } from './EditableField';
import { formatCurrency, formatDateSlash, getEndOfMonth } from '../utils';
import { Plus, Trash2, Users, Save } from 'lucide-react';
import { VendorPicker } from './VendorPicker';

interface InvoicePaperProps {
  data: InvoiceData;
  style: InvoiceStyle;
  onUpdateData: (newData: InvoiceData) => void;
  vendors?: Vendor[];
  onSelectVendor?: (vendor: Vendor) => void;
  onSaveInternal?: () => void;
  showOverlay?: boolean;
}

export const InvoicePaper: React.FC<InvoicePaperProps> = ({ 
    data, 
    style, 
    onUpdateData,
    vendors = [],
    onSelectVendor,
    onSaveInternal,
    showOverlay = false
}) => {
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [isVendorPickerOpen, setIsVendorPickerOpen] = useState(false);

  // --- Handlers ---

  const handleSenderChange = (field: keyof typeof data.sender, value: string) => {
    onUpdateData({ ...data, sender: { ...data.sender, [field]: value } });
  };

  const handleRecipientChange = (field: keyof typeof data.recipient, value: string) => {
    onUpdateData({ ...data, recipient: { ...data.recipient, [field]: value } });
  };

  const handleMetaChange = (field: keyof typeof data.meta, value: string) => {
    onUpdateData({ ...data, meta: { ...data.meta, [field]: value } });
  };

  const handlePaymentChange = (field: keyof typeof data.payment, value: string) => {
    onUpdateData({ ...data, payment: { ...data.payment, [field]: value } });
  };

  const handleFinancialChange = (field: keyof typeof data.financials, value: string | number) => {
    onUpdateData({ ...data, financials: { ...data.financials, [field]: value } });
  };

  const handleItemChange = (id: string, field: keyof typeof data.items[0], value: any) => {
    const newItems = data.items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    );
    onUpdateData({ ...data, items: newItems });
  };

  const addItem = () => {
    const newItem = {
      id: Date.now().toString(),
      description: "New Item Service",
      quantity: 1,
      unitPrice: 0.00
    };
    onUpdateData({ ...data, items: [...data.items, newItem] });
  };

  const removeItem = (id: string) => {
    onUpdateData({ ...data, items: data.items.filter(item => item.id !== id) });
  };

  // --- Calculations ---

  const subtotal = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const subtotalLessDiscount = subtotal - data.financials.discountAmount;
  const taxAmount = subtotalLessDiscount * (data.financials.taxRate / 100);
  const total = subtotalLessDiscount + taxAmount + data.financials.shipping;
  const balanceDue = total; 

  const paymentDate = getEndOfMonth(data.meta.date);
  
  // Default scale is 1 if undefined
  const scale = style.contentScale || 1;

  return (
    <div 
      id="invoice-preview"
      className={`print-full-width bg-white shadow-2xl mx-auto overflow-hidden relative ${style.fontFamily} print:shadow-none print:m-0 print:w-full print:absolute print:top-0 print:left-0`}
      style={{
        width: '210mm', 
        height: '297mm', // A4 Fixed Height
        padding: 0, // Padding moved to inner scaler for correct scaling behavior
      }}
    >
      {/* Internal Save Button (Visible in editor, hidden in print) */}
      {onSaveInternal && (
         <button 
            onClick={onSaveInternal}
            className="absolute top-2 right-2 no-print p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition z-50"
            title="Save Invoice"
         >
            <Save size={20} />
         </button>
      )}

      {/* Scaling Wrapper */}
      <div 
        style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: `${100 / scale}%`,
            height: `${100 / scale}%`,
            padding: style.margins === 'tight' ? '1rem' : style.margins === 'spacious' ? '3.5rem' : '2.5rem',
        }}
        className="h-full"
      >
          {/* Header Section - Tightened margins */}
          <div className="flex justify-between items-start mb-2">
            {/* Left: Title Box */}
            <div className="flex flex-col gap-2 w-1/2">
                <div className="border-[3px] px-6 py-1 w-fit" style={{ borderColor: style.secondaryColor }}>
                    <EditableField 
                        value={data.meta.title} 
                        onChange={(v) => handleMetaChange('title', v)}
                        className="text-4xl font-normal tracking-widest uppercase"
                        style={{ color: style.secondaryColor }}
                    />
                </div>
                
                {/* Sender Details */}
                <div className="flex flex-col text-sm font-semibold" style={{ color: style.primaryColor }}>
                    <EditableField value={data.sender.name} onChange={v => handleSenderChange('name', v)} className="uppercase font-bold text-base mb-0.5" />
                    <EditableField value={data.sender.company} onChange={v => handleSenderChange('company', v)} className="uppercase text-gray-500 font-bold" />
                    <EditableField value={`(${data.sender.website})`} onChange={v => handleSenderChange('website', v.replace(/[()]/g, ''))} className="text-gray-400 font-normal" />
                    <EditableField value={data.sender.phone} onChange={v => handleSenderChange('phone', v)} className="text-gray-400 font-normal" />
                    <EditableField value={data.sender.email} onChange={v => handleSenderChange('email', v)} className="text-gray-400 font-normal" />
                </div>
            </div>

            {/* Right: Logo & Meta */}
            <div className="flex flex-col items-end w-1/2">
                {style.logoUrl && (
                    <img 
                        src={style.logoUrl} 
                        alt="Logo" 
                        className="object-contain mb-2"
                        style={{ height: `${style.logoSize}px` }}
                    />
                )}
                
                <div className="w-full max-w-[250px] flex flex-col items-end">
                    <div className="flex justify-end w-full border-b pb-1 mb-1" style={{ borderColor: '#e5e7eb' }}>
                         {/* Date Display (Switches to Input on Click) */}
                         {isEditingDate ? (
                             <input 
                                type="date" 
                                value={data.meta.date}
                                onChange={(e) => handleMetaChange('date', e.target.value)}
                                onBlur={() => setIsEditingDate(false)}
                                autoFocus
                                className="text-right outline-none bg-transparent font-bold text-sm text-gray-500 w-full"
                             />
                         ) : (
                             <div 
                                onClick={() => setIsEditingDate(true)}
                                className="text-right font-bold text-sm text-gray-500 cursor-pointer w-full hover:bg-gray-50"
                             >
                                {formatDateSlash(data.meta.date)}
                             </div>
                         )}
                    </div>
                    <div className="flex justify-end w-full border-b pb-1 mb-1" style={{ borderColor: '#e5e7eb' }}>
                         <EditableField 
                            value={data.meta.number} 
                            onChange={v => handleMetaChange('number', v)} 
                            className="text-right font-bold text-sm"
                            style={{ color: style.secondaryColor }}
                         />
                    </div>
                </div>
            </div>
          </div>

          {/* Bill To / Pay To Grid - Reduced Gaps */}
          <div className="grid grid-cols-2 gap-8 mb-4 mt-2">
            {/* Bill To */}
            <div className="relative group/billto">
                <div className="flex items-center gap-2 border-b pb-1 mb-1" style={{ borderColor: '#e5e7eb' }}>
                    <h3 className="text-sm font-bold uppercase" style={{ color: style.primaryColor }}>
                        Bill To
                    </h3>
                    {vendors && vendors.length > 0 && (
                        <button 
                            onClick={() => setIsVendorPickerOpen(true)}
                            className="no-print opacity-0 group-hover/billto:opacity-100 transition text-gray-400 hover:text-purple-600"
                            title="Select Saved Vendor"
                        >
                            <Users size={16} />
                        </button>
                    )}
                </div>
                
                <div className="flex flex-col gap-0.5 text-sm" style={{ color: style.primaryColor }}>
                    <EditableField value={data.recipient.company} onChange={v => handleRecipientChange('company', v)} className="font-bold uppercase" placeholder="Company Name" />
                    <EditableField value={data.recipient.attn} onChange={v => handleRecipientChange('attn', v)} className="text-gray-500" placeholder="Attn" />
                    <EditableField value={data.recipient.address} onChange={v => handleRecipientChange('address', v)} className="text-gray-500 text-xs w-3/4 leading-relaxed mt-0.5" placeholder="Address" />
                    <EditableField value={data.recipient.phone} onChange={v => handleRecipientChange('phone', v)} className="text-gray-500 mt-0.5" placeholder="Phone" />
                </div>
            </div>

            {/* Pay To - Solid Header Block */}
            <div>
                 <div className="mb-1 py-1 px-2" style={{ backgroundColor: style.secondaryColor }}>
                    <h3 className="text-sm font-bold uppercase text-white">
                        Pay To
                    </h3>
                 </div>
                 <div className="flex flex-col gap-0.5 text-sm" style={{ color: style.secondaryColor }}>
                    <EditableField value={data.payment.payToName} onChange={v => handlePaymentChange('payToName', v)} className="font-bold uppercase" />
                    <EditableField value={data.payment.account} onChange={v => handlePaymentChange('account', v)} className="font-bold text-lg tracking-wider" />
                    <EditableField value={data.payment.bank} onChange={v => handlePaymentChange('bank', v)} className="font-bold uppercase" />
                </div>
            </div>
          </div>

          {/* Items Table - Reduced padding */}
          <div className="mb-4">
            {/* Header */}
            <div className="grid grid-cols-12 py-1.5 px-2 font-bold text-sm uppercase" style={{ backgroundColor: style.accentColor, color: style.secondaryColor }}>
                <div className="col-span-6">Description</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Unit Price</div>
                <div className="col-span-2 text-right">Total</div>
            </div>

            {/* Rows */}
            <div className="flex flex-col">
                {data.items.map((item) => (
                    <div key={item.id} className={`grid grid-cols-12 py-2 px-2 text-sm border-b group hover:bg-gray-50 transition-colors`} style={{ borderColor: '#f3f4f6' }}>
                        <div className="col-span-6 pr-4 relative">
                            <button 
                                 onClick={() => removeItem(item.id)}
                                 className="absolute -left-6 top-0 p-1 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity no-print"
                            >
                                <Trash2 size={14} />
                            </button>
                            <EditableField 
                                value={item.description} 
                                onChange={(v) => handleItemChange(item.id, 'description', v)} 
                                className="whitespace-pre-wrap text-gray-600"
                            />
                        </div>
                        <div className="col-span-2 text-center text-gray-500">
                             <EditableField 
                                value={item.quantity} 
                                onChange={(v) => handleItemChange(item.id, 'quantity', parseFloat(v) || 0)} 
                             />
                        </div>
                        <div className="col-span-2 text-right text-gray-500">
                            <EditableField 
                                value={item.unitPrice} 
                                onChange={(v) => handleItemChange(item.id, 'unitPrice', parseFloat(v) || 0)} 
                             />
                        </div>
                        <div className="col-span-2 text-right text-gray-500 font-medium">
                            {formatCurrency(item.quantity * item.unitPrice)}
                        </div>
                    </div>
                ))}
                
                {/* Empty Rows Filler */}
                {Array.from({ length: Math.max(0, 5 - data.items.length) }).map((_, i) => (
                    <div key={`empty-${i}`} className="grid grid-cols-12 py-2 px-2 border-b" style={{ borderColor: '#f3f4f6' }}>
                         <div className="col-span-12 h-5"></div>
                    </div>
                ))}
            </div>

            <button 
                onClick={addItem}
                className="mt-2 flex items-center gap-2 text-xs font-bold uppercase no-print px-2 py-1 rounded hover:bg-gray-100"
                style={{ color: style.primaryColor }}
            >
                <Plus size={14} /> Add Item
            </button>
          </div>

          {/* Footer / Totals Section - Reduced bottom padding */}
          <div className="grid grid-cols-2 gap-12 items-end pb-4">
             {/* Left Side: Remarks & Payment Terms */}
             <div className="text-sm">
                <div className="mb-4 text-gray-500">
                    <p className="font-normal mb-1">Remarks / Payment</p>
                    <p className="font-normal">Instructions:</p>
                </div>

                <div className="font-bold flex flex-wrap gap-1 items-center" style={{ color: style.primaryColor }}>
                    <span>Term of payment:</span>
                    <span className="text-red-500">
                        {data.payment.termsPrefix} {paymentDate}
                    </span>
                </div>
             </div>

             {/* Right Side: Calculations */}
             <div className="flex flex-col">
                <div className="flex justify-between py-1 text-sm font-bold text-gray-500 border-b border-gray-100">
                    <span>SUBTOTAL</span>
                    <span>{formatCurrency(subtotal, '')}</span>
                </div>

                <div className="flex justify-between py-1 text-sm font-bold text-red-500 border-b border-gray-100">
                    <EditableField 
                        value={data.financials.discountLabel} 
                        onChange={v => handleFinancialChange('discountLabel', v)}
                    />
                    <div className="flex items-center">
                        <span className="mr-1">-</span>
                        <EditableField 
                            value={data.financials.discountAmount} 
                            onChange={v => handleFinancialChange('discountAmount', parseFloat(v) || 0)}
                            className="text-right min-w-[3rem]"
                        />
                    </div>
                </div>

                <div className="flex justify-between py-1 text-sm font-bold text-gray-500 border-b border-gray-100">
                    <span>SUBTOTAL LESS DISCOUNT</span>
                    <span>{formatCurrency(subtotalLessDiscount, '')}</span>
                </div>

                <div className="flex justify-between py-1 text-sm font-bold text-gray-400 border-b border-gray-100">
                    <span>TAX RATE</span>
                    <div className="flex items-center">
                        <EditableField 
                            value={data.financials.taxRate} 
                            onChange={v => handleFinancialChange('taxRate', parseFloat(v) || 0)}
                            className="text-right min-w-[2rem]"
                        />
                        <span>%</span>
                    </div>
                </div>

                 <div className="flex justify-between py-1 text-sm font-bold text-gray-400 border-b border-gray-100">
                    <span>TOTAL TAX</span>
                    <span>{formatCurrency(taxAmount, '')}</span>
                </div>

                <div className="flex justify-between py-1 text-sm font-bold text-gray-400 border-b border-gray-100 mb-2">
                    <span>SHIPPING/HANDLING</span>
                     <EditableField 
                            value={data.financials.shipping} 
                            onChange={v => handleFinancialChange('shipping', parseFloat(v) || 0)}
                            className="text-right min-w-[3rem]"
                        />
                </div>

                {/* Grand Total Block */}
                <div className="flex items-center justify-between pl-4 pr-2 py-2" style={{ backgroundColor: style.secondaryColor }}>
                    <span className="text-white font-bold text-lg">Balance Due</span>
                    <span className="text-white font-bold text-2xl">MYR {formatCurrency(balanceDue, '')}</span>
                </div>
             </div>
          </div>

          {/* Footer Floating Note */}
          <div className="absolute bottom-6 right-6 text-right">
             <div className="flex gap-1 justify-end text-xs italic text-gray-400">
                <EditableField value={data.meta.footerNote} onChange={v => handleMetaChange('footerNote', v)} />
                <span>{formatDateSlash(data.meta.date)}</span>
             </div>
          </div>
      </div>

      {/* Overlay for PDF Boundary */}
      {showOverlay && (
        <div className="absolute top-0 left-0 w-full pointer-events-none z-50 overflow-hidden" style={{ height: '297mm' }}>
            <div className="w-full h-full border-b-2 border-red-500 border-dashed bg-red-500/5 relative">
                <div className="absolute bottom-0 right-0 bg-red-100 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded-tl border-t border-l border-red-200 uppercase tracking-wide">
                    A4 Page Limit (297mm)
                </div>
            </div>
        </div>
      )}

      {/* Vendor Picker Modal */}
      <VendorPicker 
        isOpen={isVendorPickerOpen} 
        onClose={() => setIsVendorPickerOpen(false)} 
        vendors={vendors}
        onSelect={onSelectVendor || (() => {})}
      />
    </div>
  );
};