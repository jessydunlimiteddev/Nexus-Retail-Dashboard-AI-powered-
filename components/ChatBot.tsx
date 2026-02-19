import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles, Loader2 } from 'lucide-react';
import { ChatMessage } from '../types';
import { createChatSession } from '../services/gemini';
import { useStore } from './StoreContext';
import { useSettings } from './SettingsContext';
import ReactMarkdown from 'react-markdown';

export const ChatBot: React.FC = () => {
  const { products, setProducts, orders, setOrders } = useStore();
  const { settings } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { id: '1', role: 'model', text: `Hello! I'm Nexus AI. How can I help you manage **${settings.storeName}** today?` }
      ]);
    }
  }, [settings.storeName]);
  
  // Use a ref to persist the chat session across renders
  const chatSessionRef = useRef<any>(null);

  // We need to keep the store data accessible to the tool handlers
  // Since the chat session is created once, we'll use refs to always have the latest data
  const productsRef = useRef(products);
  const ordersRef = useRef(orders);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  useEffect(() => {
    // Initialize chat session once
    if (!chatSessionRef.current) {
      try {
        chatSessionRef.current = createChatSession();
      } catch (error) {
        console.error("Failed to initialize chat session:", error);
        setMessages(prev => [...prev, {
          id: 'error-init',
          role: 'model',
          text: "⚠️ **API Key Missing**: Please configure your Gemini API key in the environment variables to enable the assistant."
        }]);
      }
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      if (!chatSessionRef.current) {
        // Try to re-initialize if it failed before
        chatSessionRef.current = createChatSession();
      }

      if (chatSessionRef.current) {
        let response = await chatSessionRef.current.sendMessage(userMessage.text);
        
        // Handle potential tool calls
        while (response.functionCalls) {
          const functionResponses = [];
          
          for (const call of response.functionCalls) {
            let result;
            
            if (call.name === 'get_inventory') {
              result = productsRef.current.map(p => ({ id: p.id, name: p.name, stock: p.stock, price: p.price, category: p.category }));
            } else if (call.name === 'get_orders') {
              result = ordersRef.current.map(o => ({ id: o.id, customer: o.customer, status: o.status, total: o.total }));
            } else if (call.name === 'update_product_stock') {
              const { productId, newStock } = call.args;
              setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : p));
              result = { success: true, message: `Updated stock for product ${productId} to ${newStock}` };
            } else if (call.name === 'update_order_status') {
              const { orderId, newStatus } = call.args;
              setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
              result = { success: true, message: `Updated order ${orderId} status to ${newStatus}` };
            }
            
            functionResponses.push({
              name: call.name,
              response: { result },
              id: call.id
            });
          }
          
          // Send tool results back to Gemini
          response = await chatSessionRef.current.sendMessage({
            functionResponses
          });
        }

        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: response.text
        };
        
        setMessages(prev => [...prev, botMessage]);
      }
    } catch (error) {
      console.error("Chat Error", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I'm having trouble connecting right now. Please check your API key."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 p-4 bg-primary text-black rounded-full shadow-[0_0_20px_rgba(204,243,129,0.3)] hover:scale-105 transition-all z-50 flex items-center justify-center group"
        >
          <Sparkles size={24} className="group-hover:hidden" />
          <MessageSquare size={24} className="hidden group-hover:block" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white dark:bg-dark-card rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200 dark:border-dark-border overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-200 transition-colors">
          {/* Header */}
          <div className="bg-dark-card dark:bg-black p-4 flex justify-between items-center text-white border-b border-dark-border">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 bg-primary rounded-lg text-black">
                <Bot size={18} />
              </div>
              <span className="font-bold">Nexus Assistant</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="hover:bg-dark-hover p-1 rounded-full transition-colors text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-dark-bg">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary text-black rounded-tr-none font-medium'
                      : 'bg-white dark:bg-dark-card text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-dark-border rounded-tl-none'
                  }`}
                >
                   {msg.role === 'model' ? (
                     <div className="prose prose-sm prose-p:my-0 prose-ul:my-0 dark:prose-invert max-w-none">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                     </div>
                   ) : (
                     msg.text
                   )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-dark-card p-4 rounded-2xl rounded-tl-none border border-gray-100 dark:border-dark-border flex items-center space-x-1.5">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white dark:bg-dark-card border-t border-gray-100 dark:border-dark-border">
            <div className="flex items-center space-x-2 bg-gray-50 dark:bg-dark-bg p-2 rounded-xl border border-gray-200 dark:border-dark-border focus-within:border-primary transition-colors">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask about your store..."
                className="flex-1 p-1 bg-transparent focus:outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400"
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping}
                className="p-2 bg-primary text-black rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isTyping ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};