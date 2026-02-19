import React from 'react';
import { Check, Zap, Shield, Star, Rocket } from 'lucide-react';

interface PricingTier {
  id: string;
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlight: boolean;
  cta: string;
  icon: React.ElementType;
}

const tiers: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    period: '/mo',
    description: 'Perfect for small shops just getting started.',
    features: [
      'Basic Analytics Dashboard',
      'Up to 100 Products',
      'Standard Support',
      'Basic Inventory Management',
      'Email Notifications'
    ],
    highlight: false,
    cta: 'Current Plan',
    icon: Star
  },
  {
    id: 'pro',
    name: 'Professional',
    price: '$49',
    period: '/mo',
    description: 'Advanced tools for growing businesses.',
    features: [
      'Everything in Starter',
      'Gemini AI Thinking Mode',
      'Unlimited Products',
      'Advanced Sales Forecasting',
      'Priority 24/7 Support',
      'AI Product Descriptions',
      'Custom Reports'
    ],
    highlight: true,
    cta: 'Upgrade to Pro',
    icon: Zap
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    description: 'Full-scale solutions for large organizations.',
    features: [
      'Everything in Professional',
      'Dedicated Account Manager',
      'Custom AI Model Fine-tuning',
      'API Access',
      'SLA & Uptime Guarantee',
      'Onboarding Training',
      'SSO & Advanced Security'
    ],
    highlight: false,
    cta: 'Contact Sales',
    icon: Shield
  }
];

export const UpgradePlan: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-4 py-8">
        <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
          Scale Your Business
        </h2>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
          Unlock the full potential of Nexus with our premium tiers. Get access to advanced AI strategic analysis, unlimited inventory, and priority support.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {tiers.map((tier) => (
          <div 
            key={tier.id}
            className={`relative p-8 rounded-3xl border flex flex-col transition-all duration-300 ${
              tier.highlight 
                ? 'bg-black dark:bg-zinc-900 border-primary shadow-[0_0_40px_rgba(204,243,129,0.15)] transform md:-translate-y-4' 
                : 'bg-white dark:bg-dark-card border-gray-200 dark:border-dark-border hover:border-primary/50'
            }`}
          >
            {tier.highlight && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary text-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider flex items-center shadow-lg">
                  <Rocket size={12} className="mr-1.5" />
                  Most Popular
                </span>
              </div>
            )}

            <div className="mb-8">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${
                tier.highlight ? 'bg-primary text-black' : 'bg-gray-100 dark:bg-dark-hover text-gray-600 dark:text-gray-300'
              }`}>
                <tier.icon size={24} />
              </div>
              <h3 className={`text-xl font-bold mb-2 ${tier.highlight ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                {tier.name}
              </h3>
              <p className={`text-sm ${tier.highlight ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'}`}>
                {tier.description}
              </p>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline">
                <span className={`text-5xl font-extrabold ${tier.highlight ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                  {tier.price}
                </span>
                {tier.period && (
                  <span className={`ml-2 text-lg ${tier.highlight ? 'text-gray-500' : 'text-gray-400'}`}>
                    {tier.period}
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 space-y-4 mb-8">
              {tier.features.map((feature, index) => (
                <div key={index} className="flex items-start">
                  <div className={`mt-0.5 mr-3 flex-shrink-0 ${
                    tier.highlight ? 'text-primary' : 'text-green-500'
                  }`}>
                    <Check size={18} />
                  </div>
                  <span className={`text-sm ${
                    tier.highlight ? 'text-gray-300' : 'text-gray-600 dark:text-gray-300'
                  }`}>
                    {feature}
                  </span>
                </div>
              ))}
            </div>

            <button
              className={`w-full py-4 rounded-xl font-bold text-sm transition-all duration-200 ${
                tier.highlight
                  ? 'bg-primary text-black hover:bg-primary-hover shadow-lg shadow-primary/25'
                  : tier.cta === 'Current Plan'
                  ? 'bg-gray-100 dark:bg-dark-hover text-gray-400 cursor-default'
                  : 'bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-100'
              }`}
            >
              {tier.cta}
            </button>
          </div>
        ))}
      </div>

      <div className="max-w-4xl mx-auto mt-16 p-8 bg-gray-50 dark:bg-dark-card rounded-2xl border border-gray-200 dark:border-dark-border text-center">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Need a custom solution?</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          We offer tailored packages for large enterprises with specific compliance and security requirements.
        </p>
        <button className="text-primary font-bold hover:underline">
          Contact our sales team &rarr;
        </button>
      </div>
    </div>
  );
};