import React, { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, Sparkles, Loader2, AlertTriangle, ArrowUpDown, ArrowUp, ArrowDown, Clock, X, TrendingUp, TrendingDown, CheckSquare, Square, Layers, Save, Download } from 'lucide-react';
import { Product } from '../types';
import { generateProductDescription } from '../services/gemini';
import { useStore } from './StoreContext';

const LOW_STOCK_THRESHOLD = 10;

type SortKey = keyof Product;
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

interface BulkEditState {
  stock: number | '';
  category: string;
  status: Product['status'] | '';
}

interface BulkEditEnabled {
  stock: boolean;
  category: boolean;
  status: boolean;
}

export const Inventory: React.FC = () => {
  const { products, setProducts } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Bulk Edit State
  const [isBulkEditOpen, setIsBulkEditOpen] = useState(false);
  const [bulkEditValues, setBulkEditValues] = useState<BulkEditState>({
    stock: '',
    category: '',
    status: ''
  });
  const [bulkEditEnabled, setBulkEditEnabled] = useState<BulkEditEnabled>({
    stock: false,
    category: false,
    status: false
  });

  // History Modal State
  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState<number | ''>('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjustmentError, setAdjustmentError] = useState('');

  // Sorting State
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: 'name',
    direction: 'asc',
  });
  
  // Form State
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    category: '',
    price: 0,
    stock: 0,
    description: ''
  });

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Calculate low stock items for the alert (based on current stock, not sorted order)
  const lowStockItems = products.filter(p => p.stock <= LOW_STOCK_THRESHOLD);

  // Derived filtered and sorted products
  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(term) || 
        p.category.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }

    // Sort
    result.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === undefined || bValue === undefined) return 0;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const comparison = aValue.localeCompare(bValue, undefined, { sensitivity: 'accent' });
        return sortConfig.direction === 'asc' ? comparison : -comparison;
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    return result;
  }, [products, sortConfig, searchTerm]);

  // Selection Handlers
  const toggleSelectAll = () => {
    if (selectedIds.size === products.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(products.map(p => p.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const openHistoryModal = (product: Product) => {
    setHistoryProduct(product);
    setAdjustmentAmount('');
    setAdjustmentReason('');
    setAdjustmentError('');
  };

  const handleAddAdjustment = () => {
    if (!historyProduct) return;
    
    setAdjustmentError('');

    if (adjustmentAmount === '' || adjustmentAmount === 0) {
      setAdjustmentError('Please enter a valid stock change amount.');
      return;
    }

    if (!adjustmentReason.trim()) {
      setAdjustmentError('A reason is required for manual stock changes.');
      return;
    }

    const change = Number(adjustmentAmount);
    const newStock = Math.max(0, historyProduct.stock + change);
    
    // Create new history item
    const newHistoryItem: any = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      change: change,
      reason: adjustmentReason.trim()
    };

    // Update product
    const updatedProduct: Product = {
      ...historyProduct,
      stock: newStock,
      history: [newHistoryItem, ...(historyProduct.history || [])],
      status: newStock > LOW_STOCK_THRESHOLD 
        ? 'In Stock' 
        : newStock > 0 ? 'Low Stock' : 'Out of Stock'
    };

    // Update states
    setHistoryProduct(updatedProduct);
    setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    
    // Reset form
    setAdjustmentAmount('');
    setAdjustmentReason('');
  };

  // Bulk Actions
  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedIds.size} products?`)) {
      setProducts(products.filter(p => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
    }
  };

  const handleBulkEditSave = () => {
    const updatedProducts = products.map(p => {
      if (selectedIds.has(p.id)) {
        const updates: Partial<Product> = {};
        const historyEntry: any = {
          id: Date.now().toString() + Math.random(),
          date: new Date().toISOString().split('T')[0],
          reason: 'Bulk Edit Update'
        };
        let hasChanges = false;

        if (bulkEditEnabled.stock && bulkEditValues.stock !== '') {
          const newStock = Number(bulkEditValues.stock);
          if (p.stock !== newStock) {
            historyEntry.change = newStock - p.stock;
            updates.stock = newStock;
            hasChanges = true;
          }
        }
        if (bulkEditEnabled.category && bulkEditValues.category) {
          updates.category = bulkEditValues.category;
        }
        if (bulkEditEnabled.status && bulkEditValues.status) {
          updates.status = bulkEditValues.status as Product['status'];
        }

        if (hasChanges && updates.stock !== undefined) {
             const existingHistory = p.history || [];
             updates.history = [historyEntry, ...existingHistory];
        }

        return { ...p, ...updates };
      }
      return p;
    });

    setProducts(updatedProducts);
    setIsBulkEditOpen(false);
    setSelectedIds(new Set());
    // Reset form
    setBulkEditValues({ stock: '', category: '', status: '' });
    setBulkEditEnabled({ stock: false, category: false, status: false });
  };

  const handleGenerateDescription = async () => {
    if (!newProduct.name || !newProduct.category) return;
    
    setIsGenerating(true);
    const desc = await generateProductDescription(newProduct.name, newProduct.category);
    setNewProduct(prev => ({ ...prev, description: desc }));
    setIsGenerating(false);
  };

  const handleAddProduct = () => {
    if (!newProduct.name) return;
    
    const stock = newProduct.stock || 0;
    const product: Product = {
      id: Date.now().toString(),
      name: newProduct.name || '',
      category: newProduct.category || 'General',
      price: newProduct.price || 0,
      stock: stock,
      description: newProduct.description || '',
      status: stock > LOW_STOCK_THRESHOLD ? 'In Stock' : stock > 0 ? 'Low Stock' : 'Out of Stock',
      history: [
        { id: Date.now().toString(), date: new Date().toISOString().split('T')[0], change: stock, reason: 'Initial Stock' }
      ]
    };

    setProducts([...products, product]);
    setIsModalOpen(false);
    setNewProduct({ name: '', category: '', price: 0, stock: 0, description: '' });
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== id));
      const newSelected = new Set(selectedIds);
      newSelected.delete(id);
      setSelectedIds(newSelected);
    }
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsEditModalOpen(true);
  };

  const handleUpdateProduct = () => {
    if (!editingProduct) return;
    
    const stock = editingProduct.stock;
    const updatedProduct: Product = {
      ...editingProduct,
      status: stock > LOW_STOCK_THRESHOLD ? 'In Stock' : stock > 0 ? 'Low Stock' : 'Out of Stock',
    };

    setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  const handleExport = () => {
    const headers = ['ID', 'Name', 'Category', 'Price', 'Stock', 'Status', 'Description'];
    const csvContent = [
      headers.join(','),
      ...products.map(p => [
        p.id,
        `"${p.name}"`,
        `"${p.category}"`,
        p.price.toFixed(2),
        p.stock,
        p.status,
        `"${p.description.replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const SortableHeader = ({ label, sortKey }: { label: string, sortKey: SortKey }) => (
    <th 
      className="p-4 font-semibold cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-hover transition-colors select-none group"
      onClick={() => requestSort(sortKey)}
    >
      <div className="flex items-center">
        {label}
        <span className="ml-2 flex items-center">
          {sortConfig.key === sortKey ? (
            sortConfig.direction === 'asc' ? 
              <ArrowUp size={14} className="text-primary" /> : 
              <ArrowDown size={14} className="text-primary" />
          ) : (
            <ArrowUpDown size={14} className="text-gray-400 opacity-0 group-hover:opacity-50 transition-opacity" />
          )}
        </span>
      </div>
    </th>
  );

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Inventory</h2>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center px-4 py-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors text-sm font-bold"
          >
            <Download size={18} className="mr-2" />
            Export CSV
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary-hover text-black px-5 py-2.5 rounded-xl font-bold flex items-center shadow-lg shadow-primary/20 transition-all"
          >
            <Plus size={20} className="mr-2" />
            Add Product
          </button>
        </div>
      </div>

      {/* Low Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/50 p-4 rounded-xl flex items-start animate-in fade-in slide-in-from-top-4 duration-300">
          <AlertTriangle className="text-orange-500 mr-3 mt-0.5 flex-shrink-0" size={20} />
          <div>
            <h3 className="text-orange-500 font-bold">Low Stock Warning</h3>
            <p className="text-sm text-orange-400 mt-1">
              {lowStockItems.length} products are running low on stock.
            </p>
          </div>
        </div>
      )}

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && (
        <div className="bg-primary text-black p-4 rounded-xl flex items-center justify-between shadow-lg animate-in slide-in-from-top-2">
          <div className="flex items-center font-bold">
            <Layers className="mr-3" size={20} />
            {selectedIds.size} Product{selectedIds.size > 1 ? 's' : ''} Selected
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1 bg-black/5 p-1 rounded-lg border border-black/10">
              <span className="text-[10px] uppercase font-black px-1 opacity-50">Quick Status:</span>
              <button 
                onClick={() => {
                  setProducts(products.map(p => selectedIds.has(p.id) ? { ...p, status: 'In Stock' } : p));
                  setSelectedIds(new Set());
                }}
                className="p-1.5 hover:bg-black/10 rounded text-black transition-colors tooltip"
                title="Mark as In Stock"
              >
                <CheckSquare size={14} />
              </button>
              <button 
                onClick={() => {
                  setProducts(products.map(p => selectedIds.has(p.id) ? { ...p, status: 'Out of Stock' } : p));
                  setSelectedIds(new Set());
                }}
                className="p-1.5 hover:bg-black/10 rounded text-black transition-colors tooltip"
                title="Mark as Out of Stock"
              >
                <X size={14} />
              </button>
            </div>
             <button 
              onClick={() => setIsBulkEditOpen(true)}
              className="bg-black/10 hover:bg-black/20 text-black px-4 py-2 rounded-lg font-bold text-sm transition-colors flex items-center"
            >
              <Edit2 size={16} className="mr-2" />
              Bulk Edit
            </button>
            <button 
              onClick={handleBulkDelete}
              className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-600 transition-colors flex items-center"
            >
              <Trash2 size={16} className="mr-2" />
              Delete
            </button>
            <button 
              onClick={() => setSelectedIds(new Set())}
              className="hover:bg-black/10 p-2 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden transition-colors duration-200">
        <div className="p-4 border-b border-gray-100 dark:border-dark-border">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-dark-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-dark-bg text-gray-500 dark:text-gray-400 text-sm border-b border-gray-100 dark:border-dark-border">
              <tr>
                <th className="p-4 w-10">
                  <button 
                    onClick={toggleSelectAll}
                    className="text-gray-400 hover:text-primary transition-colors"
                  >
                    {selectedIds.size === products.length && products.length > 0 ? (
                      <CheckSquare size={20} className="text-primary" />
                    ) : (
                      <Square size={20} />
                    )}
                  </button>
                </th>
                <SortableHeader label="Product Name" sortKey="name" />
                <SortableHeader label="Category" sortKey="category" />
                <SortableHeader label="Price" sortKey="price" />
                <SortableHeader label="Stock" sortKey="stock" />
                <SortableHeader label="Status" sortKey="status" />
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {filteredAndSortedProducts.map((product) => {
                const isLowStock = product.stock <= LOW_STOCK_THRESHOLD;
                const isSelected = selectedIds.has(product.id);
                return (
                  <tr 
                    key={product.id} 
                    className={`transition-colors group ${
                      isSelected ? 'bg-primary/5 dark:bg-primary/5' :
                      isLowStock 
                        ? 'bg-orange-500/5 dark:bg-orange-500/5 hover:bg-orange-500/10' 
                        : 'hover:bg-gray-50 dark:hover:bg-dark-hover'
                    }`}
                  >
                    <td className="p-4">
                       <button 
                        onClick={() => toggleSelectOne(product.id)}
                        className="text-gray-400 hover:text-primary transition-colors"
                      >
                        {isSelected ? (
                          <CheckSquare size={20} className="text-primary" />
                        ) : (
                          <Square size={20} />
                        )}
                      </button>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-gray-900 dark:text-white">{product.name}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">{product.description}</div>
                    </td>
                    <td className="p-4 text-gray-600 dark:text-gray-300">{product.category}</td>
                    <td className="p-4 text-gray-900 dark:text-white font-medium">${product.price.toFixed(2)}</td>
                    <td className={`p-4 font-bold ${isLowStock ? 'text-orange-500' : 'text-gray-600 dark:text-gray-300'}`}>
                      {product.stock}
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        product.status === 'In Stock' ? 'bg-primary/20 text-primary-hover' :
                        product.status === 'Low Stock' ? 'bg-orange-500/20 text-orange-500' :
                        'bg-red-500/20 text-red-500'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                          onClick={() => openHistoryModal(product)}
                          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg text-gray-500 hover:text-primary transition-colors tooltip"
                          title="View Stock History"
                        >
                          <Clock size={16} />
                        </button>
                        <button 
                          onClick={() => openEditModal(product)}
                          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg text-gray-500 hover:text-primary transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg text-gray-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock History Modal */}
      {historyProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 dark:border-dark-border flex flex-col max-h-[85vh]">
              <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex justify-between items-center bg-gray-50 dark:bg-dark-bg">
                <div>
                   <h3 className="text-lg font-bold text-gray-800 dark:text-white">Stock History</h3>
                   <p className="text-sm text-gray-500 dark:text-gray-400">{historyProduct.name}</p>
                   <p className="text-xs text-gray-400 mt-1">Current Stock: <span className="font-bold text-gray-700 dark:text-white">{historyProduct.stock}</span></p>
                </div>
                <button onClick={() => setHistoryProduct(null)} className="text-gray-400 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="overflow-y-auto p-0 flex-1">
                {historyProduct.history && historyProduct.history.length > 0 ? (
                  <table className="w-full text-left">
                    <thead className="bg-white dark:bg-dark-card sticky top-0 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-100 dark:border-dark-border">
                      <tr>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Reason</th>
                        <th className="px-6 py-3 text-right">Change</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                      {historyProduct.history.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors">
                          <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-300">{item.date}</td>
                          <td className="px-6 py-3 text-sm text-gray-600 dark:text-gray-300">{item.reason}</td>
                          <td className={`px-6 py-3 text-sm font-bold text-right flex items-center justify-end ${item.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {item.change > 0 ? <TrendingUp size={14} className="mr-1" /> : <TrendingDown size={14} className="mr-1" />}
                            {item.change > 0 ? '+' : ''}{item.change}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    No history available for this product.
                  </div>
                )}
              </div>
              
              {/* Manual Adjustment Form */}
              <div className="p-4 bg-gray-50 dark:bg-dark-bg border-t border-gray-100 dark:border-dark-border">
                <h4 className="text-sm font-bold text-gray-800 dark:text-white mb-3 flex items-center">
                  <Edit2 size={14} className="mr-2" />
                  Adjust Stock Level
                </h4>
                {adjustmentError && (
                  <div className="mb-3 text-xs text-red-500 font-medium flex items-center animate-pulse">
                    <AlertTriangle size={12} className="mr-1" />
                    {adjustmentError}
                  </div>
                )}
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={adjustmentAmount}
                    onChange={(e) => setAdjustmentAmount(e.target.value === '' ? '' : parseInt(e.target.value))}
                    placeholder="+/-"
                    className="w-20 p-2 border border-gray-300 dark:border-dark-border rounded-lg text-sm bg-white dark:bg-dark-card text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-400"
                  />
                  <input 
                    type="text" 
                    value={adjustmentReason}
                    onChange={(e) => setAdjustmentReason(e.target.value)}
                    placeholder="Reason for change (Required)"
                    className="flex-1 p-2 border border-gray-300 dark:border-dark-border rounded-lg text-sm bg-white dark:bg-dark-card text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-400"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddAdjustment()}
                  />
                  <button 
                    onClick={handleAddAdjustment}
                    className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg text-sm font-bold hover:opacity-80 transition-opacity whitespace-nowrap"
                  >
                    Update
                  </button>
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-dark-card border-t border-gray-100 dark:border-dark-border text-right">
                 <button 
                  onClick={() => setHistoryProduct(null)}
                  className="px-4 py-2 bg-gray-100 dark:bg-dark-hover border border-transparent rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-800 dark:text-gray-200"
                 >
                   Close
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Bulk Edit Modal */}
      {isBulkEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100 dark:border-dark-border">
             <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex justify-between items-center bg-gray-50 dark:bg-dark-bg">
                <div>
                   <h3 className="text-lg font-bold text-gray-800 dark:text-white">Bulk Edit</h3>
                   <p className="text-sm text-gray-500 dark:text-gray-400">Editing {selectedIds.size} products</p>
                </div>
                <button onClick={() => setIsBulkEditOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 space-y-5">
                {/* Stock Edit */}
                <div className={`p-4 rounded-xl border transition-all ${bulkEditEnabled.stock ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-dark-border'}`}>
                   <div className="flex items-center justify-between mb-3">
                     <label className="flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={bulkEditEnabled.stock}
                          onChange={(e) => setBulkEditEnabled({...bulkEditEnabled, stock: e.target.checked})}
                          className="mr-3 w-4 h-4 rounded text-primary focus:ring-primary bg-gray-100 dark:bg-dark-bg border-gray-300 dark:border-dark-border"
                        />
                        <span className="font-semibold text-gray-800 dark:text-white">Update Stock</span>
                     </label>
                   </div>
                   {bulkEditEnabled.stock && (
                     <input 
                       type="number"
                       placeholder="Set new stock quantity"
                       value={bulkEditValues.stock}
                       onChange={(e) => setBulkEditValues({...bulkEditValues, stock: parseInt(e.target.value) || 0})}
                       className="w-full p-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                     />
                   )}
                </div>

                {/* Status Edit */}
                <div className={`p-4 rounded-xl border transition-all ${bulkEditEnabled.status ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-dark-border'}`}>
                   <div className="flex items-center justify-between mb-3">
                     <label className="flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={bulkEditEnabled.status}
                          onChange={(e) => setBulkEditEnabled({...bulkEditEnabled, status: e.target.checked})}
                          className="mr-3 w-4 h-4 rounded text-primary focus:ring-primary bg-gray-100 dark:bg-dark-bg border-gray-300 dark:border-dark-border"
                        />
                        <span className="font-semibold text-gray-800 dark:text-white">Update Status</span>
                     </label>
                   </div>
                   {bulkEditEnabled.status && (
                     <select 
                       value={bulkEditValues.status}
                       onChange={(e) => setBulkEditValues({...bulkEditValues, status: e.target.value as Product['status']})}
                       className="w-full p-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                     >
                       <option value="">Select Status</option>
                       <option value="In Stock">In Stock</option>
                       <option value="Low Stock">Low Stock</option>
                       <option value="Out of Stock">Out of Stock</option>
                     </select>
                   )}
                </div>

                {/* Category Edit */}
                <div className={`p-4 rounded-xl border transition-all ${bulkEditEnabled.category ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-dark-border'}`}>
                   <div className="flex items-center justify-between mb-3">
                     <label className="flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={bulkEditEnabled.category}
                          onChange={(e) => setBulkEditEnabled({...bulkEditEnabled, category: e.target.checked})}
                          className="mr-3 w-4 h-4 rounded text-primary focus:ring-primary bg-gray-100 dark:bg-dark-bg border-gray-300 dark:border-dark-border"
                        />
                        <span className="font-semibold text-gray-800 dark:text-white">Update Category</span>
                     </label>
                   </div>
                   {bulkEditEnabled.category && (
                     <input 
                       type="text"
                       placeholder="Set new category"
                       value={bulkEditValues.category}
                       onChange={(e) => setBulkEditValues({...bulkEditValues, category: e.target.value})}
                       className="w-full p-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-dark-bg text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
                     />
                   )}
                </div>
              </div>

              <div className="px-6 py-4 bg-gray-50 dark:bg-black/30 flex justify-end space-x-3">
                 <button 
                  onClick={() => setIsBulkEditOpen(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium"
                 >
                   Cancel
                 </button>
                 <button 
                   onClick={handleBulkEditSave}
                   className="px-6 py-2 bg-primary text-black rounded-lg hover:bg-primary-hover font-bold flex items-center"
                 >
                   <Save size={16} className="mr-2" />
                   Apply Changes
                 </button>
              </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {isEditModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 dark:border-dark-border">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">Edit Product</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-white">
                <Plus size={24} className="transform rotate-45" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                <input 
                  type="text" 
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g. Vintage Denim Jacket"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <input 
                    type="text" 
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                    placeholder="e.g. Clothing"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price</label>
                  <input 
                    type="number" 
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Quantity</label>
                <input 
                  type="number" 
                  value={editingProduct.stock}
                  onChange={(e) => setEditingProduct({...editingProduct, stock: parseInt(e.target.value)})}
                  className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                  <button 
                    type="button"
                    onClick={async () => {
                      if (!editingProduct.name || !editingProduct.category) return;
                      setIsGenerating(true);
                      const desc = await generateProductDescription(editingProduct.name, editingProduct.category);
                      setEditingProduct(prev => prev ? ({ ...prev, description: desc }) : null);
                      setIsGenerating(false);
                    }}
                    disabled={isGenerating || !editingProduct.name}
                    className="text-xs flex items-center text-primary hover:text-primary-hover font-bold uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating ? <Loader2 size={12} className="animate-spin mr-1" /> : <Sparkles size={12} className="mr-1" />}
                    {isGenerating ? 'Generating...' : 'AI Enhance'}
                  </button>
                </div>
                <textarea 
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none h-24 resize-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  placeholder="Enter product description..."
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-black/30 flex justify-end space-x-3">
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateProduct}
                className="px-6 py-2 bg-primary text-black rounded-lg hover:bg-primary-hover font-bold"
              >
                Update Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100 dark:border-dark-border">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">Add New Product</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                <Plus size={24} className="transform rotate-45" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                <input 
                  type="text" 
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g. Vintage Denim Jacket"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <input 
                    type="text" 
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                    placeholder="e.g. Clothing"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price</label>
                  <input 
                    type="number" 
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Quantity</label>
                <input 
                  type="number" 
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({...newProduct, stock: parseInt(e.target.value)})}
                  className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                  <button 
                    type="button"
                    onClick={handleGenerateDescription}
                    disabled={isGenerating || !newProduct.name}
                    className="text-xs flex items-center text-primary hover:text-primary-hover font-bold uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating ? <Loader2 size={12} className="animate-spin mr-1" /> : <Sparkles size={12} className="mr-1" />}
                    {isGenerating ? 'Generating...' : 'AI Enhance'}
                  </button>
                </div>
                <textarea 
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none h-24 resize-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  placeholder="Enter product description..."
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-black/30 flex justify-end space-x-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddProduct}
                className="px-6 py-2 bg-primary text-black rounded-lg hover:bg-primary-hover font-bold"
              >
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};