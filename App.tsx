import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { Orders } from './components/Orders';
import { ChatBot } from './components/ChatBot';
import { UpgradePlan } from './components/UpgradePlan';
import { Settings } from './components/Settings';
import { SettingsProvider } from './components/SettingsContext';
import { StoreProvider } from './components/StoreContext';
import { Page } from './types';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  // Default to true to match the requested dark aesthetic
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Initialize theme, defaulting to dark if preference is set or just defaulting to dark based on design request
  useEffect(() => {
    // Check if user has explicit light preference, otherwise default dark
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    if (prefersLight) {
      setIsDarkMode(false);
    } else {
      setIsDarkMode(true);
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard isDarkMode={isDarkMode} />;
      case 'inventory':
        return <Inventory />;
      case 'orders':
        return <Orders />;
      case 'upgrade':
        return <UpgradePlan />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard isDarkMode={isDarkMode} />;
    }
  };

  return (
    <SettingsProvider>
      <StoreProvider>
        <div className={isDarkMode ? 'dark' : ''}>
          <Layout 
            currentPage={currentPage} 
            onNavigate={setCurrentPage} 
            isDarkMode={isDarkMode} 
            toggleTheme={toggleTheme}
          >
            {renderPage()}
            <ChatBot />
          </Layout>
        </div>
      </StoreProvider>
    </SettingsProvider>
  );
};

export default App;