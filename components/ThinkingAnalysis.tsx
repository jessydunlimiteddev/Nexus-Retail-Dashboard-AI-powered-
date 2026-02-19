import React, { useState } from 'react';
import { BrainCircuit, Sparkles, Loader2, ChevronRight } from 'lucide-react';
import { performDeepAnalysis } from '../services/gemini';
import ReactMarkdown from 'react-markdown';

export const ThinkingAnalysis: React.FC = () => {
  const [query, setQuery] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleAnalysis = async () => {
    if (!query.trim()) return;
    
    setIsThinking(true);
    setAnalysis(null);
    try {
      // This calls the service which sets thinkingBudget: 32768
      const result = await performDeepAnalysis(query);
      setAnalysis(result);
    } catch (e) {
      setAnalysis("An error occurred during analysis.");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden transition-colors duration-200">
      <div 
        className="p-5 bg-gradient-to-r from-gray-50 to-white dark:from-dark-card dark:to-dark-card flex items-center justify-between cursor-pointer group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gray-900 dark:bg-black rounded-xl text-primary border border-gray-800 dark:border-dark-border group-hover:border-primary/50 transition-colors">
            <BrainCircuit size={24} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-lg">Strategic Intelligence Hub</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Powered by Gemini 3 Pro Thinking Mode</p>
          </div>
        </div>
        <div className={`p-2 rounded-full bg-gray-100 dark:bg-dark-hover transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`}>
           <ChevronRight className="text-gray-600 dark:text-white" size={20} />
        </div>
      </div>

      {isOpen && (
        <div className="p-6 border-t border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-black/20">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              What complex business challenge should we solve?
            </label>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., Analyze the potential impact of a 20% price increase on our 'Summer Collection' given current market inflation trends and competitor pricing..."
              className="w-full h-32 p-4 border border-gray-300 dark:border-dark-border dark:bg-dark-bg dark:text-white rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none text-sm placeholder-gray-400 dark:placeholder-gray-600"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleAnalysis}
              disabled={isThinking || !query.trim()}
              className={`flex items-center space-x-2 px-8 py-3 rounded-xl font-bold text-sm transition-all ${
                isThinking 
                  ? 'bg-gray-200 dark:bg-dark-hover text-gray-500 cursor-not-allowed' 
                  : 'bg-primary text-black hover:bg-primary-hover hover:shadow-[0_0_15px_rgba(204,243,129,0.4)]'
              }`}
            >
              {isThinking ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Thinking Deeply...</span>
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Generate Analysis</span>
                </>
              )}
            </button>
          </div>

          {analysis && (
            <div className="mt-8 p-6 bg-white dark:bg-dark-bg rounded-xl border border-gray-200 dark:border-dark-border relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 pb-2">Analysis Report</h4>
              <div className="prose prose-sm prose-slate dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
                <ReactMarkdown>{analysis}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};