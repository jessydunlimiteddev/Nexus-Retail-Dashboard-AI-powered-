import React, { useState } from 'react';
import { LayoutDashboard, Package, ShoppingCart, Menu, X, Store, Sun, Moon, Bell, Settings as SettingsIcon } from 'lucide-react';
import { Page } from '../types';
import { useSettings } from './SettingsContext';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate, isDarkMode, toggleTheme }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { settings } = useSettings();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-dark-bg overflow-hidden transition-colors duration-200">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 dark:bg-black/40 backdrop-blur-xl border-r border-gray-200 dark:border-dark-border text-white transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center h-20 px-6 border-b border-gray-800 dark:border-dark-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mr-3 text-primary-foreground">
             <Store size={18} />
          </div>
          <span className="text-lg font-bold tracking-wide text-white truncate">{settings.storeName}</span>
        </div>

        <nav className="mt-8 px-4 space-y-3">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id as Page);
                  setIsSidebarOpen(false);
                }}
                className={`flex items-center w-full px-4 py-3 rounded-full transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary text-primary-foreground font-semibold shadow-[0_0_20px_rgba(204,243,129,0.3)]' 
                    : 'text-gray-400 hover:text-white hover:bg-dark-hover'
                }`}
              >
                <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-black' : 'text-gray-400 group-hover:text-white'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Premium Banner Simulation */}
        <div className="absolute bottom-20 left-4 right-4 p-4 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hidden lg:block">
           <div className="flex items-center justify-between mb-2">
             <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-primary">
               <span className="text-xs">★</span>
             </div>
             <span className="text-xs text-gray-400">Premium</span>
           </div>
           <p className="text-sm text-white font-medium mb-3">Unlock AI Insights</p>
           <button 
            onClick={() => onNavigate('upgrade')}
            className="w-full py-2 bg-primary text-black text-xs font-bold rounded-lg hover:bg-primary-hover transition-colors"
           >
             Upgrade Plan
           </button>
        </div>

        <div className="absolute bottom-0 w-full p-6 border-t border-gray-800 dark:border-dark-border">
          <div className="flex items-center space-x-3">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${settings.userName}`} alt="User" className="w-10 h-10 rounded-full bg-gray-700" />
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{settings.userName}</p>
              <p className="text-xs text-gray-500 truncate">{settings.userRole}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-20 bg-white dark:bg-transparent flex items-center justify-between px-4 lg:px-8 transition-colors duration-200">
          <div className="flex items-center">
            <button 
              onClick={toggleSidebar}
              className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-dark-hover text-gray-600 dark:text-gray-300 lg:hidden focus:outline-none mr-4"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white capitalize">
              {currentPage}
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 relative text-gray-400 hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full"></span>
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-dark-hover text-gray-600 dark:text-gray-400 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:px-8 lg:pb-8">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};