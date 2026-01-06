import React, { useState, useEffect, useRef } from 'react';
import { PaymentMethod, PaymentType, ReceiptData } from './types';
import ReceiptForm from './components/ReceiptForm';
import ReceiptPreview from './components/ReceiptPreview';
import { Printer, History, Plus, FileText, Menu, X, RefreshCw, Cloud, CloudOff, Download, Trash2, CheckSquare, Square, XSquare } from 'lucide-react';

const generateId = () => Math.random().toString(36).substr(2, 9);

const getNextReceiptNumber = (history: ReceiptData[]) => {
  const year = new Date().getFullYear();
  const prefix = `ALIF-${year}-`;
  const yearReceipts = history.filter(r => r.receiptNumber.startsWith(prefix));

  if (yearReceipts.length === 0) {
    return `${prefix}001`;
  }

  const maxSeq = yearReceipts.reduce((max, r) => {
    const parts = r.receiptNumber.split('-');
    const seq = parseInt(parts[2]);
    return !isNaN(seq) && seq > max ? seq : max;
  }, 0);

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
};

const API_URL = '/api/receipts';

const App: React.FC = () => {
  const [history, setHistory] = useState<ReceiptData[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Ref for print iframe
  const printIframeRef = useRef<HTMLIFrameElement>(null);

  const createNewReceiptState = (): ReceiptData => ({
    id: generateId(),
    timestamp: Date.now(),
    receiptNumber: getNextReceiptNumber(history),
    date: new Date().toISOString().split('T')[0],
    customerName: '',
    customerCNIC: '',
    customerPhone: '',
    customerAddress: '',
    productDescription: '',
    assetModel: '',
    amount: 0,
    currency: 'PKR',
    totalFinancedAmount: 0,
    balanceRemaining: 0,
    paymentType: PaymentType.DOWN_PAYMENT,
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    bankReference: '',
    transactionId: '',
    installmentNumber: 1,
    totalInstallments: 12,
    installmentDueDate: '',
    description: '',
    receivedBy: 'Alif Finance (Private) Limited'
  });

  const [data, setData] = useState<ReceiptData>(createNewReceiptState());

  useEffect(() => {
    fetchReceipts();
  }, []);

  const fetchReceipts = async () => {
    setIsLoading(true);
    setSyncError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch receipts');
      const receipts = await response.json();
      setHistory(receipts);
      setIsOnline(true);
      localStorage.setItem('alif_receipt_history', JSON.stringify(receipts));
    } catch (error) {
      console.error('Error fetching receipts:', error);
      setSyncError('Could not connect to database. Using local data.');
      setIsOnline(false);
      const saved = localStorage.getItem('alif_receipt_history');
      if (saved) setHistory(JSON.parse(saved));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const isNew = !history.find(h => h.id === data.id);
    if (isNew && data.customerName === '') {
      const nextNum = getNextReceiptNumber(history);
      if (data.receiptNumber !== nextNum) {
        setData(prev => ({ ...prev, receiptNumber: nextNum }));
      }
    }
  }, [history, data.id, data.customerName]);

  const handleSave = async () => {
    setIsSaving(true);
    setSyncError(null);
    const receiptToSave = { ...data, timestamp: Date.now() };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receiptToSave),
      });

      if (!response.ok) throw new Error('Failed to save receipt');

      const existingIndex = history.findIndex(h => h.id === data.id);
      let newHistory = [...history];

      if (existingIndex >= 0) {
        newHistory[existingIndex] = receiptToSave;
      } else {
        newHistory = [receiptToSave, ...newHistory];
      }

      setHistory(newHistory);
      localStorage.setItem('alif_receipt_history', JSON.stringify(newHistory));
      setIsOnline(true);
      alert("✅ Receipt saved to database!");
    } catch (error) {
      console.error('Error saving receipt:', error);
      setSyncError('Could not save to database. Saved locally.');
      setIsOnline(false);

      const existingIndex = history.findIndex(h => h.id === data.id);
      let newHistory = [...history];
      if (existingIndex >= 0) {
        newHistory[existingIndex] = receiptToSave;
      } else {
        newHistory = [receiptToSave, ...newHistory];
      }
      setHistory(newHistory);
      localStorage.setItem('alif_receipt_history', JSON.stringify(newHistory));
      alert("⚠️ Receipt saved locally (database unavailable)");
    } finally {
      setIsSaving(false);
    }
  };

  const handleNew = () => {
    if (confirm("Start a new receipt? Unsaved changes will be lost.")) {
      setData(createNewReceiptState());
      setIsHistoryOpen(false);
    }
  };

  const loadFromHistory = (item: ReceiptData) => {
    if (isSelectMode) {
      toggleSelection(item.id);
      return;
    }
    if (confirm("Load this receipt? Current form data will be replaced.")) {
      setData(item);
      setIsHistoryOpen(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLogoUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setLogoUrl(url);
  };

  const formatHistoryAmount = (amount: number) => {
    return `Rs. ${amount.toLocaleString('en-PK')}`;
  };

  // Selection functions
  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const selectAll = () => {
    setSelectedIds(new Set(history.map(h => h.id)));
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    setIsSelectMode(false);
  };

  // Download single receipt as PDF
  const downloadReceipt = (item: ReceiptData) => {
    setData(item);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // Download multiple receipts
  const downloadSelected = () => {
    if (selectedIds.size === 0) {
      alert('Please select at least one receipt to download.');
      return;
    }

    const selectedReceipts = history.filter(h => selectedIds.has(h.id));

    // Download one by one with delays
    alert(`Downloading ${selectedReceipts.length} receipt(s). Each will open for printing.`);

    let index = 0;
    const downloadNext = () => {
      if (index < selectedReceipts.length) {
        setData(selectedReceipts[index]);
        setTimeout(() => {
          window.print();
          index++;
          if (index < selectedReceipts.length) {
            setTimeout(downloadNext, 1000);
          }
        }, 300);
      }
    };
    downloadNext();
  };

  const downloadAll = () => {
    if (history.length === 0) {
      alert('No receipts to download.');
      return;
    }
    if (confirm(`Download all ${history.length} receipts? Each will open for printing.`)) {
      setSelectedIds(new Set(history.map(h => h.id)));
      setTimeout(downloadSelected, 100);
    }
  };

  // Delete functions
  const deleteReceipts = async (ids: string[]) => {
    if (ids.length === 0) return;

    const confirmMsg = ids.length === 1
      ? 'Delete this receipt? This cannot be undone.'
      : `Delete ${ids.length} receipts? This cannot be undone.`;

    if (!confirm(confirmMsg)) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`${API_URL}?ids=${ids.join(',')}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete');

      const newHistory = history.filter(h => !ids.includes(h.id));
      setHistory(newHistory);
      localStorage.setItem('alif_receipt_history', JSON.stringify(newHistory));
      setSelectedIds(new Set());
      setIsSelectMode(false);

      // If current receipt was deleted, create new one
      if (ids.includes(data.id)) {
        setData(createNewReceiptState());
      }

      alert(`✅ Deleted ${ids.length} receipt(s)`);
    } catch (error) {
      console.error('Error deleting:', error);
      alert('❌ Failed to delete. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const deleteSelected = () => {
    deleteReceipts(Array.from(selectedIds));
  };

  const deleteAll = () => {
    if (confirm(`Delete ALL ${history.length} receipts? This cannot be undone!`)) {
      deleteReceipts(history.map(h => h.id));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="flex flex-col h-screen print:hidden">
        {/* Navbar */}
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 h-16 shrink-0">
          <div className="max-w-screen-2xl mx-auto px-4 h-full flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsHistoryOpen(!isHistoryOpen)} className="lg:hidden p-2 hover:bg-slate-100 rounded-md">
                <Menu className="w-5 h-5 text-slate-600" />
              </button>
              <div className="flex items-center gap-2 select-none">
                <img src="/alif-logo.jpg" alt="Alif Finance" className="h-8 object-contain" />
              </div>
              <div className="hidden md:block h-6 w-px bg-slate-200 mx-2"></div>
              <span className="hidden md:block font-medium text-slate-500 text-sm">Receipt Generator</span>
              <div className={`hidden md:flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${isOnline ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                }`}>
                {isOnline ? <Cloud className="w-3 h-3" /> : <CloudOff className="w-3 h-3" />}
                {isOnline ? 'Synced' : 'Offline'}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchReceipts}
                disabled={isLoading}
                className="hidden md:flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-alif-600 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                Sync
              </button>
              <button
                onClick={handleNew}
                className="hidden md:flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-alif-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Receipt
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-alif-500 hover:bg-alif-600 focus:outline-none transition-all hover:shadow-md"
              >
                <Printer className="w-4 h-4" />
                Print / Download PDF
              </button>
            </div>
          </div>
        </nav>

        {syncError && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-700">
            ⚠️ {syncError}
            <button onClick={fetchReceipts} className="ml-2 underline hover:no-underline">Retry</button>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden relative">
          {/* Sidebar History */}
          <aside className={`
              fixed inset-y-0 left-0 z-40 w-80 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-full
              ${isHistoryOpen ? 'translate-x-0 top-16' : '-translate-x-full lg:translate-x-0'}
          `}>
            <div className="h-full flex flex-col">
              {/* Header with actions */}
              <div className="p-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                    <History className="w-4 h-4 text-alif-500" />
                    Receipts ({history.length})
                  </h3>
                  <button onClick={() => setIsHistoryOpen(false)} className="lg:hidden">
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-1">
                  <button
                    onClick={() => setIsSelectMode(!isSelectMode)}
                    className={`flex items-center gap-1 px-2 py-1 text-xs rounded ${isSelectMode ? 'bg-alif-100 text-alif-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                  >
                    <CheckSquare className="w-3 h-3" />
                    Select
                  </button>

                  {isSelectMode && (
                    <>
                      <button
                        onClick={selectAll}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-slate-100 text-slate-600 hover:bg-slate-200 rounded"
                      >
                        <Square className="w-3 h-3" />
                        All
                      </button>
                      <button
                        onClick={clearSelection}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-slate-100 text-slate-600 hover:bg-slate-200 rounded"
                      >
                        <XSquare className="w-3 h-3" />
                        Clear
                      </button>
                    </>
                  )}

                  <div className="flex-1"></div>

                  {selectedIds.size > 0 ? (
                    <>
                      <button
                        onClick={downloadSelected}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 rounded"
                      >
                        <Download className="w-3 h-3" />
                        ({selectedIds.size})
                      </button>
                      <button
                        onClick={deleteSelected}
                        disabled={isDeleting}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-red-100 text-red-700 hover:bg-red-200 rounded disabled:opacity-50"
                      >
                        <Trash2 className="w-3 h-3" />
                        ({selectedIds.size})
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={downloadAll}
                        disabled={history.length === 0}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 rounded disabled:opacity-50"
                        title="Download All"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                      <button
                        onClick={deleteAll}
                        disabled={history.length === 0 || isDeleting}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 rounded disabled:opacity-50"
                        title="Delete All"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Receipt list */}
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {isLoading ? (
                  <div className="text-center py-10 text-slate-400 text-sm">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                    Loading receipts...
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-sm">
                    No receipts saved yet.
                  </div>
                ) : (
                  history.map((item) => (
                    <div
                      key={item.id}
                      className={`relative group rounded-lg border transition-all hover:shadow-sm
                                  ${data.id === item.id ? 'bg-alif-50 border-alif-200' : 'bg-white border-slate-100 hover:border-alif-200'}
                                  ${selectedIds.has(item.id) ? 'ring-2 ring-alif-400' : ''}
                              `}
                    >
                      {/* Selection checkbox */}
                      {isSelectMode && (
                        <div
                          className="absolute left-2 top-2 z-10"
                          onClick={(e) => { e.stopPropagation(); toggleSelection(item.id); }}
                        >
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer
                            ${selectedIds.has(item.id) ? 'bg-alif-500 border-alif-500 text-white' : 'border-slate-300 bg-white'}`}>
                            {selectedIds.has(item.id) && <span className="text-xs">✓</span>}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => loadFromHistory(item)}
                        className={`w-full text-left p-3 ${isSelectMode ? 'pl-9' : ''}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className={`font-mono text-xs font-bold ${data.id === item.id ? 'text-alif-700' : 'text-slate-500'}`}>
                            {item.receiptNumber}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="font-medium text-slate-800 truncate text-sm">
                          {item.customerName || "Untitled"}
                        </div>
                        <div className="text-xs text-slate-500 mt-1 flex justify-between">
                          <span>{item.paymentType}</span>
                          <span className="font-semibold text-slate-700">
                            {formatHistoryAmount(item.amount)}
                          </span>
                        </div>
                      </button>

                      {/* Quick action buttons (visible on hover) */}
                      {!isSelectMode && (
                        <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => { e.stopPropagation(); downloadReceipt(item); }}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 rounded text-blue-600"
                            title="Download PDF"
                          >
                            <Download className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteReceipts([item.id]); }}
                            className="p-1.5 bg-red-50 hover:bg-red-100 rounded text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>

          {/* Main Workspace */}
          <main className="flex-1 overflow-y-auto bg-slate-50/50 p-4 lg:p-8">
            <div className="max-w-6xl mx-auto flex flex-col xl:flex-row gap-8">
              <div className="w-full xl:w-5/12 flex flex-col gap-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-serif font-bold text-slate-800">Edit Details</h2>
                    <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
                      ID: {data.receiptNumber}
                    </span>
                  </div>
                  <ReceiptForm
                    data={data}
                    onChange={setData}
                    onLogoUpload={handleLogoUpload}
                    logoPreview={logoUrl}
                    onSave={handleSave}
                    isSaving={isSaving}
                  />
                </div>
              </div>

              <div className="w-full xl:w-7/12">
                <div className="sticky top-6">
                  <div className="flex justify-between items-center mb-4 px-1">
                    <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Live Preview
                    </h2>
                  </div>
                  <div className="w-full">
                    <ReceiptPreview data={data} logoUrl={logoUrl} />
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-xs text-slate-400">
                      Preview scales automatically. Prints on A4.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* PRINT VIEW */}
      <div className="hidden print:block bg-white w-full h-auto">
        <div className="max-w-[210mm] mx-auto pt-4">
          <ReceiptPreview data={data} logoUrl={logoUrl} />
        </div>
      </div>
    </div>
  );
};

export default App;