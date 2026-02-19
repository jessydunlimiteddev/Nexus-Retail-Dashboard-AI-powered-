import React, { useState } from 'react';
import { Filter, MoreHorizontal, Download, CheckSquare, Square, CheckCircle2, Truck, XCircle, Clock } from 'lucide-react';
import { Order } from '../types';
import { useStore } from './StoreContext';

export const Orders: React.FC = () => {
  const { orders, setOrders } = useStore();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleExport = () => {
    // Define headers
    const headers = ['Order ID', 'Customer', 'Date', 'Items', 'Total', 'Status'];
    
    // Map data to CSV rows
    const csvContent = [
      headers.join(','),
      ...orders.map(order => [
        order.id,
        `"${order.customer}"`,
        order.date,
        order.items,
        order.total.toFixed(2),
        order.status
      ].join(','))
    ].join('\n');

    // Create Blob and download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `orders_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === orders.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(orders.map(o => o.id)));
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

  const handleBatchUpdateStatus = (newStatus: Order['status']) => {
    setOrders(orders.map(order => 
      selectedIds.has(order.id) ? { ...order, status: newStatus } : order
    ));
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Orders</h2>
        <div className="flex space-x-3">
          {selectedIds.size > 0 && (
            <div className="flex items-center space-x-2 bg-primary/10 border border-primary/20 p-1 rounded-xl animate-in fade-in slide-in-from-right-4">
              <span className="text-xs font-bold text-primary px-2">{selectedIds.size} Selected</span>
              <div className="flex space-x-1">
                <button 
                  onClick={() => handleBatchUpdateStatus('Shipped')}
                  className="p-1.5 hover:bg-primary/20 rounded-lg text-primary transition-colors tooltip"
                  title="Mark as Shipped"
                >
                  <Truck size={16} />
                </button>
                <button 
                  onClick={() => handleBatchUpdateStatus('Delivered')}
                  className="p-1.5 hover:bg-primary/20 rounded-lg text-primary transition-colors tooltip"
                  title="Mark as Delivered"
                >
                  <CheckCircle2 size={16} />
                </button>
                <button 
                  onClick={() => handleBatchUpdateStatus('Cancelled')}
                  className="p-1.5 hover:bg-red-500/20 rounded-lg text-red-500 transition-colors tooltip"
                  title="Cancel Orders"
                >
                  <XCircle size={16} />
                </button>
              </div>
            </div>
          )}
          <button className="flex items-center px-4 py-2 border border-gray-200 dark:border-dark-border rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors text-sm font-medium">
            <Filter size={16} className="mr-2" />
            Filter
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center px-4 py-2 bg-white dark:bg-white text-black rounded-xl hover:bg-gray-100 transition-colors text-sm font-bold"
          >
             <Download size={16} className="mr-2" />
            Export
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden transition-colors duration-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-dark-bg text-gray-500 dark:text-gray-400 text-sm border-b border-gray-100 dark:border-dark-border">
              <tr>
                <th className="p-4 w-10">
                  <button 
                    onClick={toggleSelectAll}
                    className="text-gray-400 hover:text-primary transition-colors"
                  >
                    {selectedIds.size === orders.length && orders.length > 0 ? (
                      <CheckSquare size={20} className="text-primary" />
                    ) : (
                      <Square size={20} />
                    )}
                  </button>
                </th>
                <th className="p-4 font-semibold">Order ID</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Items</th>
                <th className="p-4 font-semibold">Total</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {orders.map((order) => {
                const isSelected = selectedIds.has(order.id);
                return (
                  <tr 
                    key={order.id} 
                    className={`hover:bg-gray-50 dark:hover:bg-dark-hover transition-colors ${isSelected ? 'bg-primary/5 dark:bg-primary/5' : ''}`}
                  >
                    <td className="p-4">
                      <button 
                        onClick={() => toggleSelectOne(order.id)}
                        className="text-gray-400 hover:text-primary transition-colors"
                      >
                        {isSelected ? (
                          <CheckSquare size={20} className="text-primary" />
                        ) : (
                          <Square size={20} />
                        )}
                      </button>
                    </td>
                    <td className="p-4 font-medium text-primary">{order.id}</td>
                    <td className="p-4">
                      <div className="font-medium text-gray-900 dark:text-white">{order.customer}</div>
                    </td>
                    <td className="p-4 text-gray-500 dark:text-gray-400">{order.date}</td>
                    <td className="p-4 text-gray-600 dark:text-gray-300">{order.items}</td>
                    <td className="p-4 font-bold text-gray-900 dark:text-white">${order.total.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        order.status === 'Delivered' ? 'bg-green-500/20 text-green-500' :
                        order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-500' :
                        order.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-500' :
                        order.status === 'Cancelled' ? 'bg-red-500/20 text-red-500' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button className="p-2 text-gray-400 hover:text-white dark:hover:bg-gray-800 rounded-lg transition-colors">
                        <MoreHorizontal size={20} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-gray-100 dark:border-dark-border flex justify-center">
          <button className="text-sm text-gray-500 dark:text-gray-400 font-medium hover:text-primary transition-colors">View All Orders</button>
        </div>
      </div>
    </div>
  );
};
