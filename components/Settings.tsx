import React, { useState, useEffect } from 'react';
import { Save, Bell, Shield, CreditCard, Globe, User, Mail, Store, CheckCircle, Lock, Key, CreditCard as BillingIcon } from 'lucide-react';
import { useSettings } from './SettingsContext';

type SettingTab = 'general' | 'account' | 'notifications' | 'security' | 'billing' | 'localization';

export const Settings: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const [localSettings, setLocalSettings] = useState(settings);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingTab>('general');

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSave = () => {
    updateSettings(localSettings);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const tabs: { id: SettingTab; label: string; icon: any }[] = [
    { id: 'general', label: 'General', icon: Store },
    { id: 'account', label: 'Account', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'localization', label: 'Localization', icon: Globe },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Store Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Store Name</label>
                  <input 
                    type="text" 
                    value={localSettings.storeName}
                    onChange={(e) => setLocalSettings({...localSettings, storeName: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Store Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      type="email" 
                      value={localSettings.storeEmail}
                      onChange={(e) => setLocalSettings({...localSettings, storeEmail: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
                  <select 
                    value={localSettings.currency}
                    onChange={(e) => setLocalSettings({...localSettings, currency: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="JPY">JPY - Japanese Yen</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      case 'account':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">User Profile</h3>
              <div className="flex items-center space-x-6 mb-6">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${localSettings.userName}`} 
                  alt="Avatar" 
                  className="w-20 h-20 rounded-full bg-gray-100 dark:bg-dark-bg border-4 border-primary/20" 
                />
                <button className="text-sm font-bold text-primary hover:underline">Change Avatar</button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={localSettings.userName}
                    onChange={(e) => setLocalSettings({...localSettings, userName: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                  <select 
                    value={localSettings.userRole}
                    onChange={(e) => setLocalSettings({...localSettings, userRole: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Editor">Editor</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Notification Preferences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-dark-bg">
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">Email Notifications</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Daily summaries and order alerts.</p>
                  </div>
                  <button 
                    onClick={() => setLocalSettings({...localSettings, emailNotifications: !localSettings.emailNotifications})}
                    className={`w-12 h-6 rounded-full transition-colors relative ${localSettings.emailNotifications ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${localSettings.emailNotifications ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-dark-bg">
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">Push Notifications</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Real-time desktop alerts.</p>
                  </div>
                  <button 
                    onClick={() => setLocalSettings({...localSettings, pushNotifications: !localSettings.pushNotifications})}
                    className={`w-12 h-6 rounded-full transition-colors relative ${localSettings.pushNotifications ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${localSettings.pushNotifications ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Security Settings</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-dark-bg">
                  <div className="flex items-center">
                    <Lock className="text-primary mr-4" size={24} />
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white">Two-Factor Authentication</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Add an extra layer of security to your account.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setLocalSettings({...localSettings, twoFactorAuth: !localSettings.twoFactorAuth})}
                    className={`w-12 h-6 rounded-full transition-colors relative ${localSettings.twoFactorAuth ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${localSettings.twoFactorAuth ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>
                <div className="p-4 rounded-xl border border-gray-100 dark:border-dark-border">
                  <h4 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center">
                    <Key size={16} className="mr-2" />
                    Change Password
                  </h4>
                  <div className="space-y-3">
                    <input type="password" placeholder="Current Password" className="w-full p-2 border border-gray-300 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-bg text-sm" />
                    <input type="password" placeholder="New Password" className="w-full p-2 border border-gray-300 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-dark-bg text-sm" />
                    <button className="px-4 py-2 bg-gray-800 dark:bg-white text-white dark:text-black rounded-lg text-xs font-bold">Update Password</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'billing':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Subscription & Billing</h3>
              <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 mb-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm font-medium text-primary uppercase tracking-wider">Current Plan</p>
                    <h4 className="text-2xl font-bold text-gray-900 dark:text-white">{localSettings.billingPlan} Plan</h4>
                  </div>
                  <BillingIcon size={32} className="text-primary" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Your next billing date is March 18, 2026.</p>
                <button className="px-6 py-2 bg-primary text-black rounded-xl font-bold text-sm">Manage Subscription</button>
              </div>
              <div className="space-y-4">
                <h4 className="font-bold text-gray-800 dark:text-white">Payment Method</h4>
                <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-dark-border rounded-xl">
                  <div className="flex items-center">
                    <div className="w-12 h-8 bg-gray-100 dark:bg-dark-bg rounded flex items-center justify-center mr-4">
                      <span className="text-xs font-bold">VISA</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white">Visa ending in 4242</p>
                      <p className="text-xs text-gray-500">Expires 12/28</p>
                    </div>
                  </div>
                  <button className="text-sm font-bold text-primary">Edit</button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'localization':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Localization</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
                  <select 
                    value={localSettings.language}
                    onChange={(e) => setLocalSettings({...localSettings, language: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Timezone</label>
                  <select 
                    value={localSettings.timezone}
                    onChange={(e) => setLocalSettings({...localSettings, timezone: e.target.value})}
                    className="w-full p-3 border border-gray-300 dark:border-dark-border rounded-xl focus:ring-2 focus:ring-primary outline-none bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white"
                  >
                    <option value="UTC-8 (Pacific Time)">UTC-8 (Pacific Time)</option>
                    <option value="UTC-5 (Eastern Time)">UTC-5 (Eastern Time)</option>
                    <option value="UTC+0 (GMT)">UTC+0 (GMT)</option>
                    <option value="UTC+1 (Central Europe)">UTC+1 (Central Europe)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Settings</h2>
        <div className="flex items-center space-x-4">
          {showSuccess && (
            <div className="flex items-center text-green-500 font-medium animate-in fade-in slide-in-from-right-4">
              <CheckCircle size={18} className="mr-2" />
              Saved!
            </div>
          )}
          <button 
            onClick={handleSave}
            className="bg-primary hover:bg-primary-hover text-black px-6 py-2 rounded-xl font-bold flex items-center shadow-lg shadow-primary/20 transition-all"
          >
            <Save size={20} className="mr-2" />
            Save Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Navigation Tabs */}
        <div className="space-y-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === item.id 
                  ? 'bg-primary text-black shadow-lg shadow-primary/20' 
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-hover'
              }`}
            >
              <item.icon size={18} className="mr-3" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="md:col-span-2">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};
