import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, User, Sparkles, MessageSquare, ShieldCheck, Database, Trash2, Key } from 'lucide-react';

const AIAdvisor = ({ data }) => {
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hello! I am PuneGuard AI, your mission control advisor. I have analyzed the ward datasets and climate models for PMC. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [apiKey, setApiKey] = useState(localStorage.getItem('anthropic_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(!apiKey);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const quickQueries = [
    "Which wards have the highest heat risk?",
    "Show me the tree deficit for Bhawani Peth.",
    "Predict energy demand for May if temp rises by 2°C.",
    "What is the total carbon footprint of Pune PMC?",
    "Suggest a plantation plan for Kasba ward.",
    "Summarize the UHI intensity projections."
  ];

  const handleSend = async (text = input) => {
    if (!text.trim()) return;
    
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    if (!apiKey) {
      // Simulation Mode fallback
      setTimeout(() => {
        const simulatedResponses = [
          "I've analyzed the ward metrics. Bhawani Peth shows a critical tree deficit of 18%. Recommend immediate Phase 1 plantation.",
          "Based on temperature trends, May energy demand will likely spike by 22% if the UHI effect isn't mitigated.",
          "Wards like Kasba and Ghole Road are currently at 88/100 risk. Activating cooling centers is prioritized.",
          "Carbon footprint analysis complete: Transport sector contributes 42% of city emissions. Shift to EVs recommended."
        ];
        const response = simulatedResponses[Math.floor(Math.random() * simulatedResponses.length)];
        setMessages(prev => [...prev, { role: 'ai', content: `[SIMULATION MODE] ${response} (Connect API key for live Claude analysis)` }]);
        setIsTyping(false);
      }, 1500);
      return;
    }

    try {
      // System prompt with dataset context
      const wardContext = data.wards.map(w => `${w.name}: Risk ${w.heatRiskScore}, Trees ${w.treePercent}%, Pop ${w.populationPercent}%`).join('\n');
      
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'dangerously-allow-browser': 'true'
        },
        body: JSON.stringify({
          model: "claude-3-sonnet-20240229",
          max_tokens: 1000,
          system: `You are PuneGuard AI, an expert in Pune urban heat resilience. 
          Use this dataset context to answer questions:
          WARDS DATA:
          ${wardContext}
          
          Energy Demand Index: ${data.energy.monthlyIndex.join(', ')}
          
          Provide specific, data-driven advice for Pune Municipal Corporation (PMC). Be professional, mission-oriented, and concise.`,
          messages: [{ role: "user", content: text }]
        })
      });

      const result = await response.json();
      if (result.content && result.content[0]) {
        setMessages(prev => [...prev, { role: 'ai', content: result.content[0].text }]);
      } else {
        throw new Error(result.error?.message || 'Failed to get AI response');
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: `Error: ${error.message}. Please click the 🔑 Key icon above and select "USE SIMULATION MODE" to test the app without an API key.` }]);
    } finally {
      setIsTyping(false);
    }
  };

  const saveApiKey = () => {
    localStorage.setItem('anthropic_key', apiKey);
    setShowKeyInput(false);
  };

  const clearChat = () => {
    setMessages([{ role: 'ai', content: "Hello! I am PuneGuard AI, your mission control advisor. I have analyzed the ward datasets and climate models for PMC. How can I help you today?" }]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[700px]">
      {/* Sidebar - Quick Queries */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        <div className="bg-card border border-border p-6 rounded-card flex-grow overflow-y-auto space-y-4">
          <h3 className="text-[10px] font-bold text-textMuted uppercase tracking-widest flex items-center gap-2">
            <MessageSquare className="w-3 h-3 text-primary" /> Preset Directives
          </h3>
          <div className="space-y-2">
            {quickQueries.map((q, i) => (
              <button 
                key={i} 
                onClick={() => handleSend(q)}
                className="w-full text-left p-3 text-[10px] bg-white/5 border border-border rounded-lg text-textPrimary hover:border-primary/50 hover:bg-primary/5 transition-all leading-tight"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border p-4 rounded-card">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-textMuted uppercase">Mission Intelligence</span>
            <div className="flex gap-2">
              <button onClick={() => setShowKeyInput(true)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-tag transition-all">
                <Key className="w-3 h-3 text-textMuted" />
              </button>
              <button onClick={clearChat} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-tag transition-all">
                <Trash2 className="w-3 h-3 text-critical" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 ${apiKey ? 'bg-safe' : 'bg-warning'} rounded-full animate-pulse`} />
            <span className="text-[10px] font-bold text-textPrimary uppercase tracking-widest">
              {apiKey ? 'Claude-3.5-Sonnet Online' : 'Simulation Mode Active'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-3 bg-card border border-border rounded-card flex flex-col overflow-hidden relative">
        {showKeyInput && (
          <div className="absolute inset-0 z-50 bg-background/90 backdrop-blur-sm flex items-center justify-center p-8 text-center">
            <div className="max-w-sm space-y-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h4 className="text-xl font-bold">Secure AI Access</h4>
                <p className="text-xs text-textMuted mt-2">Enter your Anthropic Claude API Key to enable the PuneGuard AI Advisor.</p>
              </div>
              <div className="space-y-3">
                <input 
                  type="password" 
                  value={apiKey} 
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-ant-..." 
                  className="w-full bg-white/5 border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary"
                />
                <button onClick={saveApiKey} className="w-full py-3 bg-primary text-white font-bold rounded-lg shadow-lg hover:shadow-primary/20">
                  ACTIVATE ADVISOR
                </button>
                <button 
                  onClick={() => { setApiKey(''); setShowKeyInput(false); }} 
                  className="w-full py-3 bg-white/5 text-textPrimary font-bold rounded-lg hover:bg-white/10 transition-all border border-border"
                >
                  USE SIMULATION MODE (NO KEY REQUIRED)
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="p-4 border-b border-border bg-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bot className="w-5 h-5 text-primary" />
            <div>
              <h3 className="text-sm font-bold">PuneGuard AI Advisor</h3>
              <p className="text-[8px] text-textMuted uppercase font-bold tracking-widest">Analyzing PMC Datasets in Real-Time</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-3 h-3 text-textMuted" />
            <span className="text-[10px] text-textMuted font-bold">v1.2-beta</span>
          </div>
        </div>

        <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary' : 'bg-white/10'}`}>
                  {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-primary" />}
                </div>
                <div className={`p-4 rounded-card text-sm leading-relaxed ${msg.role === 'user' ? 'bg-primary text-white shadow-lg' : 'bg-white/5 border border-border'}`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-white/5 p-4 rounded-card border border-border flex gap-1">
                  <span className="w-1.5 h-1.5 bg-textMuted rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-textMuted rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-textMuted rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-border">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="relative"
          >
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query the city dataset..."
              className="w-full bg-white/5 border border-border rounded-xl px-6 py-4 text-sm pr-16 focus:outline-none focus:border-primary transition-all"
            />
            <button 
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-primary text-white rounded-lg hover:shadow-lg transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-[8px] text-textMuted mt-3 text-center uppercase tracking-widest font-bold">
            Powered by Anthropic Claude · Context: PMC Ward Analysis & Climate Data
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;
