import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line, Legend } from 'recharts';
import { DollarSign, Users, ShoppingBag, ArrowUpRight, ArrowDownRight, TrendingUp, Activity } from 'lucide-react';
import { SalesData } from '../types';
import { ThinkingAnalysis } from './ThinkingAnalysis';

const initialData: SalesData[] = [
  { name: 'Mon', sales: 4000, visitors: 2400 },
  { name: 'Tue', sales: 3000, visitors: 1398 },
  { name: 'Wed', sales: 2000, visitors: 9800 },
  { name: 'Thu', sales: 2780, visitors: 3908 },
  { name: 'Fri', sales: 1890, visitors: 4800 },
  { name: 'Sat', sales: 2390, visitors: 3800 },
  { name: 'Sun', sales: 3490, visitors: 4300 },
];

const initialForecastData = [
  { day: 'Next Mon', forecast: 3800 },
  { day: 'Next Tue', forecast: 3200 },
  { day: 'Next Wed', forecast: 4100 },
  { day: 'Next Thu', forecast: 4400 },
  { day: 'Next Fri', forecast: 5200 },
  { day: 'Next Sat', forecast: 5800 },
  { day: 'Next Sun', forecast: 6300 },
];

const StatCard: React.FC<{ title: string; value: string; trend: string; isPositive: boolean; icon: React.ElementType }> = ({ title, value, trend, isPositive, icon: Icon }) => (
  <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border transition-colors duration-200 group hover:border-primary/30">
    <div className="flex items-center justify-between mb-4">
      <div className="p-3 rounded-full bg-gray-50 dark:bg-dark-hover text-gray-600 dark:text-gray-400 group-hover:bg-primary group-hover:text-black transition-colors duration-300">
        <Icon size={24} />
      </div>
      <div className={`flex items-center text-sm font-medium ${isPositive ? 'text-primary' : 'text-red-500'}`}>
        {isPositive ? <ArrowUpRight size={16} className="mr-1" /> : <ArrowDownRight size={16} className="mr-1" />}
        {trend}
      </div>
    </div>
    <div>
      <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1 transition-all duration-300">{value}</h3>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
    </div>
  </div>
);

interface DashboardProps {
  isDarkMode?: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ isDarkMode = false }) => {
  // Use the neon lime color #ccf381
  const primaryColor = '#ccf381'; 
  const secondaryColor = '#3f3f46';

  const chartColors = {
    grid: isDarkMode ? '#222' : '#e2e8f0',
    text: '#71717a', // zinc-500
    tooltipBg: isDarkMode ? '#121212' : '#fff',
    tooltipText: isDarkMode ? '#fff' : '#0f172a',
    stroke: primaryColor,
  };

  // Real-time stats simulation
  const [metrics, setMetrics] = useState({
    revenue: 54239,
    orders: 1245,
    visitors: 82430
  });

  const [trends, setTrends] = useState({
    revenue: { pct: 12.5, positive: true },
    orders: { pct: 8.2, positive: true },
    visitors: { pct: 2.4, positive: false }
  });

  // Chart Data State
  const [chartData, setChartData] = useState<SalesData[]>(initialData);
  const [forecastChartData, setForecastChartData] = useState(initialForecastData);

  useEffect(() => {
    const interval = setInterval(() => {
      // Update Metrics
      setMetrics(current => {
        // Revenue: Higher chance of increase, but occasional dips (refunds/adjustments)
        // Range: -150 to +450
        const revDelta = Math.random() > 0.25 
          ? Math.floor(Math.random() * 450) + 50 
          : -Math.floor(Math.random() * 150);
        
        // Orders: Usually goes up, rare cancellations (-1)
        const ordDelta = Math.random() > 0.2 
          ? Math.floor(Math.random() * 4) + 1 
          : -Math.floor(Math.random() * 2);

        // Visitors: Volatile, up and down
        // Range: -80 to +120
        const visDelta = Math.random() > 0.4 
          ? Math.floor(Math.random() * 120) + 10 
          : -Math.floor(Math.random() * 80);

        // Update trends to slightly drift and reflect immediate direction
        setTrends(t => ({
          revenue: { 
            pct: Math.abs(t.revenue.pct + (revDelta * 0.0005)), 
            positive: revDelta >= 0 
          },
          orders: { 
            pct: Math.abs(t.orders.pct + (ordDelta * 0.01)), 
            positive: ordDelta >= 0 
          },
          visitors: { 
            pct: Math.abs(t.visitors.pct + (visDelta * 0.002)), 
            positive: visDelta >= 0 
          }
        }));

        return {
          revenue: Math.max(0, current.revenue + revDelta),
          orders: Math.max(0, current.orders + ordDelta),
          visitors: Math.max(0, current.visitors + visDelta)
        };
      });

      // Update Chart Data (Fluctuate existing values to simulate real-time updates)
      setChartData(prevData => prevData.map(item => ({
        ...item,
        sales: Math.max(1000, item.sales + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 300)),
        visitors: Math.max(500, item.visitors + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 500))
      })));

      // Update Forecast Data
      setForecastChartData(prevData => prevData.map(item => ({
        ...item,
        forecast: Math.max(2000, item.forecast + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 200))
      })));

    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Net Revenue" 
          value={`$${metrics.revenue.toLocaleString()}`}
          trend={`${trends.revenue.pct.toFixed(1)}% vs last month`} 
          isPositive={trends.revenue.positive} 
          icon={DollarSign} 
        />
        <StatCard 
          title="New Orders" 
          value={metrics.orders.toLocaleString()} 
          trend={`${trends.orders.pct.toFixed(1)}% vs last quarter`} 
          isPositive={trends.orders.positive} 
          icon={ShoppingBag} 
        />
        <StatCard 
          title="Total Visitors" 
          value={metrics.visitors.toLocaleString()} 
          trend={`${trends.visitors.pct.toFixed(1)}% vs last week`} 
          isPositive={trends.visitors.positive} 
          icon={Users} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border transition-colors duration-200">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Revenue Overview</h3>
            <select className="bg-gray-50 dark:bg-dark-bg border-none text-sm rounded-lg px-3 py-1 text-gray-600 dark:text-gray-400 focus:ring-1 focus:ring-primary">
              <option>This Week</option>
              <option>Last Week</option>
            </select>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: chartColors.text, fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: chartColors.text, fontSize: 12}} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    color: chartColors.tooltipText,
                    borderRadius: '12px', 
                    border: `1px solid ${chartColors.grid}`, 
                  }}
                />
                <Area type="monotone" dataKey="sales" stroke={primaryColor} strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border transition-colors duration-200">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-6">Visitor Traffic</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: chartColors.text, fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    color: chartColors.tooltipText,
                    borderRadius: '12px', 
                    border: `1px solid ${chartColors.grid}`, 
                  }}
                />
                <Bar dataKey="visitors" fill={primaryColor} radius={[4, 4, 4, 4]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <ThinkingAnalysis />

      <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border transition-colors duration-200">
        <div className="flex items-center justify-between mb-6">
            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-primary" />
                    AI Sales Forecast (7 Days)
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Projected revenue prediction based on historical data.</p>
            </div>
            <span className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-medium">Beta Model</span>
        </div>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: chartColors.text, fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: chartColors.text, fontSize: 12}} tickFormatter={(value) => `$${value}`} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: chartColors.tooltipBg,
                  color: chartColors.tooltipText,
                  borderRadius: '12px', 
                  border: `1px solid ${chartColors.grid}`, 
                }}
                formatter={(value: number) => [`$${value}`, 'Forecast']}
              />
              <Legend wrapperStyle={{paddingTop: '20px'}} />
              <Line 
                type="monotone" 
                dataKey="forecast" 
                stroke={primaryColor} 
                strokeWidth={3}
                dot={{ r: 4, fill: '#000', strokeWidth: 2, stroke: primaryColor }}
                activeDot={{ r: 6, fill: primaryColor }}
                name="Projected Sales"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};