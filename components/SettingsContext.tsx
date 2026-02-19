import React, { createContext, useContext, useState, useEffect } from 'react';

interface SettingsState {
  storeName: string;
  storeEmail: string;
  currency: string;
  userName: string;
  userRole: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  twoFactorAuth: boolean;
  language: string;
  timezone: string;
  billingPlan: 'Free' | 'Pro' | 'Enterprise';
}

interface SettingsContextType {
  settings: SettingsState;
  updateSettings: (updates: Partial<SettingsState>) => void;
}

const defaultSettings: SettingsState = {
  storeName: 'Nexus Retail',
  storeEmail: 'contact@nexusretail.com',
  currency: 'USD',
  userName: 'Guy Hawkins',
  userRole: 'Admin',
  emailNotifications: true,
  pushNotifications: false,
  twoFactorAuth: false,
  language: 'English',
  timezone: 'UTC-8 (Pacific Time)',
  billingPlan: 'Pro',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SettingsState>(() => {
    const saved = localStorage.getItem('nexus_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('nexus_settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (updates: Partial<SettingsState>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
