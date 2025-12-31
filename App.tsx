import React, { useState, useEffect } from 'react';
import { InvoiceData, InvoiceStyle, SavedInvoice, Vendor } from './types';
import { INITIAL_DATA } from './constants';
import { InvoicePaper } from './components/InvoicePaper';
import { StyleSidebar } from './components/StyleSidebar';
import { Home } from './components/Home';
import { SaveDialog } from './components/SaveDialog';
import { exportToJson } from './utils';
import { Settings, Printer, Save as SaveIcon, Download, Loader2, Eye } from 'lucide-react';

// --- File System Access API Types ---
interface FileSystemFileHandle {
  kind: 'file';
  name: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<FileSystemWritableFileStream>;
}
interface FileSystemWritableFileStream extends WritableStream {
  write: (data: any) => Promise<void>;
  close: () => Promise<void>;
}
declare global {
  interface Window {
    showOpenFilePicker: (options?: any) => Promise<FileSystemFileHandle[]>;
    showSaveFilePicker: (options?: any) => Promise<FileSystemFileHandle>;
  }
}

type ViewState = 'home' | 'editor';

const App: React.FC = () => {
  // --- View State ---
  const [view, setView] = useState<ViewState>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  // --- Data State ---
  const [data, setData] = useState<InvoiceData>(INITIAL_DATA);
  const [style, setStyle] = useState<InvoiceStyle>({
    themeName: "Original",
    fontFamily: "font-sans",
    headerTitleSize: "text-4xl",
    primaryColor: "#581c87", 
    secondaryColor: "#a855f7",
    accentColor: "#f3e8ff",
    logoUrl: "https://www.pove.my/wp-content/uploads/2019/06/new-logo-webbanner.png",
    logoSize: 50,
    borderRadius: "rounded-none",
    itemLineStyle: "border-b",
    margins: "comfortable",
    contentScale: 1
  });

  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>([]);
  const [savedVendors, setSavedVendors] = useState<Vendor[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  // Default API Key provided by user
  const [pdfApiKey, setPdfApiKey] = useState('sk_e7aab766845ccc6b31d4f3b45716e79f19d9ae8e');

  // --- Database State (File Handle) ---
  const [dbFileHandle, setDbFileHandle] = useState<FileSystemFileHandle | null>(null);

  // --- Effects ---
  
  // Load saved invoices from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('progen_saved_invoices');
      if (saved) {
        const parsed = JSON.parse(saved);
        setSavedInvoices(Array.isArray(parsed) ? parsed : []);
      } else {
        const defaultInvoice: SavedInvoice = {
            id: 'default-001',
            name: 'Default Template',
            lastModified: Date.now(),
            data: INITIAL_DATA,
            style: style
        };
        setSavedInvoices([defaultInvoice]);
        localStorage.setItem('progen_saved_invoices', JSON.stringify([defaultInvoice]));
      }

      // Load Vendors
      const vendors = localStorage.getItem('progen_saved_vendors');
      if (vendors) {
        const parsedVendors = JSON.parse(vendors);
        setSavedVendors(Array.isArray(parsedVendors) ? parsedVendors : []);
      }

      // Load API Key
      const apiKey = localStorage.getItem('progen_pdfshift_key');
      if (apiKey) setPdfApiKey(apiKey);
    } catch (e) {
      console.error("Failed to load saved data", e);
    }
  }, []);

  const handleUpdateApiKey = (key: string) => {
    setPdfApiKey(key);
    localStorage.setItem('progen_pdfshift_key', key);
  };

  // --- Handlers ---

  const handleCreateNew = () => {
    setData(INITIAL_DATA);
    setCurrentId(null);
    setView('editor');
    setIsSidebarOpen(true);
    setShowOverlay(false);
  };

  const handleOpenInvoice = (invoice: SavedInvoice) => {
    setData(invoice.data);
    setStyle(invoice.style);
    setCurrentId(invoice.id);
    setView('editor');
    setIsSidebarOpen(false); 
    setShowOverlay(false);
  };

  const handleDeleteInvoice = (id: string) => {
    if (window.confirm("Are you sure you want to delete this invoice?")) {
      setSavedInvoices(prev => {
        const updated = prev.filter(inv => inv.id !== id);
        localStorage.setItem('progen_saved_invoices', JSON.stringify(updated));
        return updated;
      });
    }
  };

  // --- Vendor Handlers ---

  const handleSaveVendor = (vendor: Vendor) => {
    let updated = [...savedVendors];
    const index = updated.findIndex(v => v.id === vendor.id);
    if (index >= 0) {
        updated[index] = vendor;
    } else {
        updated.push(vendor);
    }
    setSavedVendors(updated);
    localStorage.setItem('progen_saved_vendors', JSON.stringify(updated));
  };

  const handleDeleteVendor = (id: string) => {
     const updated = savedVendors.filter(v => v.id !== id);
     setSavedVendors(updated);
     localStorage.setItem('progen_saved_vendors', JSON.stringify(updated));
  };

  const handleSelectVendor = (vendor: Vendor) => {
     // Logic to generate invoice number: DATE-INITIALS
     const today = new Date();
     const datePart = today.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '');
     
     // Initials: First letter of each word in company name, max 4
     const initials = vendor.company
        .split(' ')
        .map(w => w[0])
        .join('')
        .toUpperCase()
        .substring(0, 4);
     
     const newInvoiceNumber = `${datePart}-${initials}`;

     setData(prev => ({
        ...prev,
        recipient: {
            company: vendor.company,
            attn: vendor.attn ? `(${vendor.attn})` : '',
            address: vendor.address,
            phone: vendor.phone
        },
        meta: {
            ...prev.meta,
            number: newInvoiceNumber
        }
     }));
  };

  // --- Saving Flow ---

  const triggerSaveFlow = () => {
    setIsSaveDialogOpen(true);
  };

  const finalizeSave = (name: string) => {
    const existingIndex = savedInvoices.findIndex(inv => inv.name === name);
    let updatedInvoices = [...savedInvoices];
    let newId = currentId;

    if (existingIndex >= 0) {
      newId = updatedInvoices[existingIndex].id;
      updatedInvoices[existingIndex] = {
        id: newId,
        name: name,
        lastModified: Date.now(),
        data,
        style
      };
    } else {
      newId = Date.now().toString();
      updatedInvoices.push({
        id: newId,
        name: name,
        lastModified: Date.now(),
        data,
        style
      });
    }

    setSavedInvoices(updatedInvoices);
    localStorage.setItem('progen_saved_invoices', JSON.stringify(updatedInvoices));
    setCurrentId(newId);
    setIsSaveDialogOpen(false);
  };

  const handleSaveJson = () => {
    const exportData = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      data,
      style
    };
    const cleanName = data.recipient.company.replace(/[^a-z0-9 \-_]/gi, '_').trim() || 'Invoice';
    const cleanNumber = data.meta.number.replace(/[^a-z0-9 \-_]/gi, '_').trim();
    exportToJson(exportData, `${cleanName} - ${cleanNumber}.json`);
  };

  const handleLoadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.data && json.style) {
            setData(json.data);
            setStyle(json.style);
            alert("Invoice loaded successfully!");
        } else {
            alert("Invalid invoice file format.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // =========================================================
  // --- DATABASE ENGINE (Backup/Restore with File System API) ---
  // =========================================================

  // 1. Core Logic to Apply Data to State
  const processDatabaseRestore = (jsonString: string): boolean => {
      try {
          const json = JSON.parse(jsonString);
          
          const backupInvoices = Array.isArray(json.invoices) ? json.invoices : [];
          const backupVendors = Array.isArray(json.vendors) ? json.vendors : [];
          
          const message = `Database Found:\n\n` +
                          `• ${backupInvoices.length} Invoices\n` +
                          `• ${backupVendors.length} Vendors\n\n` +
                          `Load this database? This will replace current unsaved session data.`;

          if (window.confirm(message)) {
              // Direct State Injection (Hot Restore)
              setSavedInvoices(backupInvoices);
              setSavedVendors(backupVendors);
              
              // Persist to browser storage (cache)
              localStorage.setItem('progen_saved_invoices', JSON.stringify(backupInvoices));
              localStorage.setItem('progen_saved_vendors', JSON.stringify(backupVendors));

              // Restore active draft if exists
              if (json.currentDraft) {
                  if (json.currentDraft.data) setData(json.currentDraft.data);
                  if (json.currentDraft.style) setStyle(json.currentDraft.style);
                  setCurrentId(json.currentDraft.currentId || null);
              }
              return true;
          }
      } catch (err: any) {
          console.error("DB Restore Error:", err);
          alert("Error parsing database file: " + err.message);
      }
      return false;
  };

  // 2. Open Handler (Hybrid: FSA or Fallback)
  const handleOpenDatabase = async () => {
    // Check for File System Access API support
    if ('showOpenFilePicker' in window) {
        try {
            const [handle] = await window.showOpenFilePicker({
                types: [{
                    description: 'ProGen Database',
                    accept: { 'application/json': ['.json'] }
                }],
                multiple: false
            });
            
            const file = await handle.getFile();
            const text = await file.text();
            
            if (processDatabaseRestore(text)) {
                setDbFileHandle(handle); // Remember this file handle
                alert(`Database connected: ${file.name}`);
            }
        } catch (err: any) {
            // Ignore abort errors (user cancelled picker)
            if (err.name !== 'AbortError') {
                console.error(err);
                alert("Error opening system picker. Using basic upload.");
                // Use fallback on error
                document.getElementById('hidden-db-input')?.click();
            }
        }
    } else {
        // Fallback for Firefox/Safari
        document.getElementById('hidden-db-input')?.click();
    }
  };

  // 3. Save Handler (Hybrid: Save or Save As)
  const handleSaveDatabase = async (forceSaveAs: boolean = false) => {
    // Generate Data
    const backupData = {
        meta: "ProGen Platform Database",
        version: "1.5",
        timestamp: new Date().toISOString(),
        invoices: savedInvoices, 
        vendors: savedVendors,
        currentDraft: { data, style, currentId }
    };

    if ('showSaveFilePicker' in window) {
        try {
            let handle = dbFileHandle;

            // If "Save As" requested OR no handle exists yet, open picker
            if (forceSaveAs || !handle) {
                const suggestedName = `ProGen-DB-${new Date().toISOString().split('T')[0]}.json`;
                handle = await window.showSaveFilePicker({
                    suggestedName,
                    types: [{
                        description: 'ProGen Database',
                        accept: { 'application/json': ['.json'] }
                    }]
                });
            }

            if (handle) {
                // Write to file
                const writable = await handle.createWritable();
                await writable.write(JSON.stringify(backupData, null, 2));
                await writable.close();

                setDbFileHandle(handle);
                // Slight toast notification logic could go here
                alert("Database Saved Successfully!");
            }
        } catch (err: any) {
            if (err.name !== 'AbortError') {
                console.error(err);
                alert("Error saving to file system. Attempting download instead.");
                exportToJson(backupData, `ProGen-Backup-Fallback.json`);
            }
        }
    } else {
        // Fallback for Firefox/Safari
        const dateStr = new Date().toISOString().split('T')[0];
        exportToJson(backupData, `ProGen-Backup-${dateStr}.json`);
    }
  };

  // 4. Fallback Input Change Handler
  const handleFallbackDbLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
          if (ev.target?.result) {
              processDatabaseRestore(ev.target.result as string);
          }
      };
      reader.readAsText(file);
      e.target.value = ''; // Reset
  };

  // =========================================================

  // --- Reset Function ---
  const handleFactoryReset = () => {
      if(confirm("DANGER: This will wipe all Invoices and Vendors from this browser.\n\nAre you sure you want to clean the slate?")) {
          localStorage.removeItem('progen_saved_invoices');
          localStorage.removeItem('progen_saved_vendors');
          setSavedInvoices([]);
          setSavedVendors([]);
          window.location.reload();
      }
  }


  const handleDownloadPdf = async () => {
    if (!pdfApiKey) {
      alert("Please enter your PDFShift API Key in the Settings menu (sidebar) first.");
      setIsSidebarOpen(true);
      return;
    }

    const element = document.getElementById('invoice-preview');
    if (!element) return;

    setIsGeneratingPdf(true);

    const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>Invoice</title>
        <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
        <script src="https://cdn.tailwindcss.com"></script>
        <script>
          tailwind.config = {
            theme: {
              extend: {
                fontFamily: {
                  sans: ['Inter', 'sans-serif'],
                  serif: ['Playfair Display', 'serif'],
                  mono: ['Fira Code', 'monospace'],
                },
                colors: {
                  glass: "rgba(255, 255, 255, 0.25)",
                }
              },
            },
          }
        </script>
        <style>
            @page { 
                size: A4; 
                margin: 0; 
            }
            body { 
                margin: 0; 
                padding: 0; 
                background: white; 
                -webkit-print-color-adjust: exact !important; 
                print-color-adjust: exact !important;
            }
            .print-wrapper {
                width: 210mm;
                height: 297mm; /* Strict A4 Height */
                margin: 0 auto;
                background: white;
                overflow: hidden; /* Prevent spillover to page 2 */
                position: relative;
                padding: 0; /* REMOVED PADDING to align with 'Scan Eye' preview which handles inner padding */
            }
            /* Hide non-print elements that might have been cloned */
            .no-print { display: none !important; }
        </style>
      </head>
      <body>
        <div class="print-wrapper ${style.fontFamily}">
            ${element.innerHTML}
        </div>
      </body>
    </html>
    `;

    try {
        const response = await fetch('https://api.pdfshift.io/v3/convert/pdf', {
            method: 'POST',
            headers: {
                'X-API-Key': pdfApiKey.trim(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                source: htmlContent,
                landscape: false,
                use_print: false,
                sandbox: false,
                delay: 2500,
                format: 'A4',
                margin: '0px' // Force zero margins in PDFShift
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`PDFShift Error (${response.status}): ${errorText}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Generate filename: Vendor - (Month Year)
        const cleanName = data.recipient.company.replace(/[^a-z0-9 \-_]/gi, '_').trim() || 'Invoice';
        
        let datePart = '';
        try {
            const dateObj = new Date(data.meta.date);
            if (!isNaN(dateObj.getTime())) {
                const month = dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                const year = dateObj.getFullYear();
                datePart = `(${month} ${year})`;
            }
        } catch (e) {
            // Fallback
        }

        const filename = datePart ? `${cleanName} - ${datePart}.pdf` : `${cleanName}.pdf`;

        link.setAttribute('download', filename);
        
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);
    } catch (error: any) {
        console.error(error);
        alert(error.message || "Error generating PDF. Please check your API Key.");
    } finally {
        setIsGeneratingPdf(false);
    }
  };

  // Default Name generation for Save Dialog
  const getDefaultSaveName = () => {
    if (currentId) {
       const current = savedInvoices.find(i => i.id === currentId);
       if (current) return current.name;
    }
    return `${data.recipient.company} - ${data.meta.number}`;
  };

  return (
    <div className="min-h-screen bg-[conic-gradient(at_top_left,_var(--tw-gradient-stops))] from-indigo-100 via-purple-100 to-cyan-100 text-gray-800 font-sans relative overflow-x-hidden">
      
      {/* Background Orbs/Glows for Aurora Effect */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-300 rounded-full blur-[120px] opacity-40"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-300 rounded-full blur-[120px] opacity-40"></div>
          <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-pink-300 rounded-full blur-[100px] opacity-30"></div>
      </div>

      {/* Top Navbar (Hidden on Print) */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white/40 backdrop-blur-xl border-b border-white/40 shadow-sm z-40 flex justify-between items-center px-6 print:hidden">
        <div className="flex items-center gap-3">
            {view === 'editor' && (
              <>
                <button 
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-2 rounded-lg hover:bg-white/50 text-gray-700 transition"
                    title="Open Settings"
                >
                    <Settings size={20} />
                </button>
                <button 
                    onClick={() => setShowOverlay(!showOverlay)}
                    className={`p-2 rounded-lg transition ${showOverlay ? 'bg-purple-100 text-purple-700 ring-2 ring-purple-200' : 'hover:bg-white/50 text-gray-700'}`}
                    title="Toggle PDF Boundary Preview"
                >
                    <Eye size={20} />
                </button>
              </>
            )}
            <h1 
              onClick={() => setView('home')}
              className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 cursor-pointer tracking-tight"
            >
                ProGen<span className="font-light">Invoice</span>
                {dbFileHandle && <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded border border-green-200 align-middle">DB Linked</span>}
            </h1>
        </div>
        
        {view === 'editor' && (
          <div className="flex gap-3">
              <button 
                  onClick={triggerSaveFlow}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600/90 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-all text-sm font-medium backdrop-blur-md"
              >
                  <SaveIcon size={16} /> Save Invoice
              </button>
              <button 
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingPdf}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-900/90 text-white rounded-lg shadow-lg hover:bg-black transition-all text-sm font-medium backdrop-blur-md disabled:opacity-70 disabled:cursor-not-allowed"
              >
                  {isGeneratingPdf ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
                  {isGeneratingPdf ? 'Generating...' : 'Save PDF'}
              </button>
          </div>
        )}
      </nav>

      {/* Main Content Area */}
      {view === 'home' ? (
        <Home 
          invoices={savedInvoices}
          vendors={savedVendors}
          onCreateNew={handleCreateNew}
          onOpen={handleOpenInvoice}
          onDelete={handleDeleteInvoice}
          // Passing modified handlers for FSA
          onSavePlatform={() => handleSaveDatabase(false)} 
          onLoadPlatform={handleOpenDatabase}
          onSaveVendor={handleSaveVendor}
          onDeleteVendor={handleDeleteVendor}
          dbConnected={!!dbFileHandle}
          onSaveAs={() => handleSaveDatabase(true)}
        />
      ) : (
        <main 
          className={`pt-24 pb-12 px-4 transition-all duration-300 min-h-screen flex justify-center ${isSidebarOpen ? 'ml-0 md:ml-80' : ''} print:ml-0 print:pt-0 print:p-0 print:bg-white`}
        >
          <InvoicePaper 
              data={data} 
              style={style} 
              onUpdateData={setData} 
              vendors={savedVendors}
              onSelectVendor={handleSelectVendor}
              onSaveInternal={triggerSaveFlow}
              showOverlay={showOverlay}
          />
        </main>
      )}

      {/* Sidebar Modal */}
      <StyleSidebar 
        isOpen={isSidebarOpen && view === 'editor'}
        onClose={() => setIsSidebarOpen(false)}
        style={style}
        onUpdateStyle={setStyle}
        onSaveJson={handleSaveJson}
        onLoadJson={handleLoadJson}
        onSaveCache={triggerSaveFlow}
        onGoHome={() => setView('home')}
        pdfApiKey={pdfApiKey}
        onUpdatePdfApiKey={handleUpdateApiKey}
        onFactoryReset={handleFactoryReset}
      />

      {/* Save Dialog */}
      <SaveDialog 
        isOpen={isSaveDialogOpen}
        onClose={() => setIsSaveDialogOpen(false)}
        onSave={finalizeSave}
        defaultName={getDefaultSaveName()}
        existingNames={savedInvoices.map(i => i.name)}
      />

      {/* Fallback Input for Non-FSA Browsers */}
      <input 
        type="file" 
        id="hidden-db-input" 
        accept=".json" 
        onChange={handleFallbackDbLoad} 
        className="hidden" 
      />

    </div>
  );
};

export default App;