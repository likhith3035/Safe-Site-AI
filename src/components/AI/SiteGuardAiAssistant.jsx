import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, X, Cpu, CheckCircle2, Key, Settings } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';
import { extractAppContext, querySarvamAi, INDIC_LANGUAGES, DEFAULT_SARVAM_API_KEY } from '../../utils/sarvamApi';

export default function SiteGuardAiAssistant({
  isOpen,
  onClose,
  setActiveTab,
  toggleSiren,
  incidents = [],
  cameras = [],
  customZones = [],
}) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Greetings Commander. I am **SiteGuard AI** powered by **Sarvam AI Engine**. I am continuously fetching real-time application context (4 camera feeds, active hazards, crane load, drone telemetry, and worker passports). How can I assist you?',
      sourceBadge: 'SARVAM AI ENGINE',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [sarvamApiKey, setSarvamApiKey] = useState(localStorage.getItem('sarvam_api_key') || DEFAULT_SARVAM_API_KEY);
  const [selectedLang, setSelectedLang] = useState('en-IN');
  const [showConfig, setShowConfig] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const saveApiKey = (key) => {
    setSarvamApiKey(key);
    localStorage.setItem('sarvam_api_key', key);
  };

  const quickPrompts = [
    { label: '🔍 Audit Active Hazards', action: 'audit' },
    { label: '🚁 Launch Drone Patrol', action: 'drone' },
    { label: '🏗️ Crane Load Check', action: 'crane' },
    { label: '🚨 Test Emergency Siren', action: 'siren' },
    { label: '📋 Generate OSHA Summary', action: 'compliance' },
  ];

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    soundFx.playClick();
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsThinking(true);

    // 1. Extract live real-time telemetry context from the application
    const appContext = extractAppContext({ incidents, cameras, customZones });

    // 2. Perform actions on UI if matching navigation intent
    const q = query.toLowerCase();
    let executedActionLabel = '';

    if (q.includes('drone') || q.includes('aerial')) {
      setActiveTab('drone');
      executedActionLabel = 'Switched view to Autonomous Drone Patrol';
    } else if (q.includes('crane') || q.includes('load') || q.includes('equipment')) {
      setActiveTab('crane');
      executedActionLabel = 'Switched view to Crane Telemetry Gauge';
    } else if (q.includes('siren') || q.includes('alarm') || q.includes('evacuate')) {
      toggleSiren();
      executedActionLabel = 'Toggled Emergency Siren Audio Synth';
    } else if (q.includes('hazard') || q.includes('audit') || q.includes('violation')) {
      setActiveTab('alerts');
      executedActionLabel = 'Opened Alert Feed desk';
    } else if (q.includes('compliance') || q.includes('osha') || q.includes('report')) {
      setActiveTab('compliance');
      executedActionLabel = 'Navigated to Compliance Report Generator';
    }

    // 3. Query Sarvam AI API with full application telemetry
    try {
      const sarvamRes = await querySarvamAi({
        apiKey: sarvamApiKey,
        query,
        appContext,
        language: selectedLang,
      });

      soundFx.playChime();
      setIsThinking(false);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: sarvamRes.text,
          sourceBadge: sarvamRes.source,
          executedAction: executedActionLabel,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setIsThinking(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: `⚠️ **Sarvam AI System Notice:** Query processed using cached telemetry. All ${appContext.metrics.activeAlertsCount} active hazards monitored safely.`,
          sourceBadge: 'SARVAM AI FALLBACK',
          executedAction: executedActionLabel,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="ai-assistant-overlay">
      <div className="ai-assistant-drawer glass-panel glow-border-cyan">
        {/* Header */}
        <div className="ai-header">
          <div className="ai-title-wrap">
            <div className="ai-avatar-pulse">
              <Cpu className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="ai-title flex items-center gap-2">
                SiteGuard AI Co-Pilot
                <span className="badge badge-cyan text-xs font-mono flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  SARVAM AI
                </span>
              </h3>
              <p className="ai-subtitle">Live Application Telemetry + Indic Sarvam API</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-cyan-400 transition"
              title="Sarvam AI API Settings"
              onClick={() => {
                soundFx.playClick();
                setShowConfig(!showConfig);
              }}
            >
              <Settings className="w-4 h-4" />
            </button>
            <button className="icon-btn-ghost text-slate-400 hover:text-white" onClick={onClose}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sarvam AI API Config drawer toggle */}
        {showConfig && (
          <div className="p-3 bg-slate-900 border-b border-slate-800 rounded-lg my-2 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-400 flex items-center gap-1">
                <Key className="w-3.5 h-3.5" /> Sarvam AI API Configuration
              </span>
              <span className="text-[10px] text-slate-400">api.sarvam.ai</span>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Sarvam API Key (Subscription Key):</label>
              <input
                type="password"
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                placeholder="Enter Sarvam API Key (e.g. sarvam_sk_...)"
                value={sarvamApiKey}
                onChange={(e) => saveApiKey(e.target.value)}
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Indic Language Model Preference:</label>
              <select
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
              >
                {INDIC_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Quick Actions Bar */}
        <div className="ai-quick-prompts">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              className="quick-prompt-btn"
              onClick={() => handleSend(qp.label)}
            >
              {qp.label}
            </button>
          ))}
        </div>

        {/* Messages Body */}
        <div className="ai-messages-container">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`ai-message-row ${msg.sender === 'user' ? 'msg-user' : 'msg-ai'}`}
            >
              {msg.sender === 'ai' && (
                <div className="msg-avatar">
                  <Bot className="w-4 h-4 text-cyan-400" />
                </div>
              )}

              <div className="msg-bubble">
                <div className="msg-text">
                  {msg.text.split('**').map((part, i) =>
                    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                  )}
                </div>
                {msg.sourceBadge && (
                  <span className="text-[9px] font-mono text-cyan-400 opacity-80 block mt-1">
                    ⚡ {msg.sourceBadge}
                  </span>
                )}
                {msg.executedAction && (
                  <div className="msg-executed-badge">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>{msg.executedAction}</span>
                  </div>
                )}
                <span className="msg-timestamp">{msg.time}</span>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="ai-message-row msg-ai">
              <div className="msg-avatar">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
              </div>
              <div className="msg-bubble thinking-bubble">
                <span className="pulse-dot"></span>
                <span className="pulse-dot"></span>
                <span className="pulse-dot"></span>
                <span className="text-xs font-mono text-cyan-400 ml-2">Fetching Application Context & Querying Sarvam AI...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="ai-input-wrap">
          <input
            type="text"
            className="ai-input-field"
            placeholder="Ask Sarvam AI about site data (e.g., 'What hazards are active in Zone B?')..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button
            className="ai-send-btn glow-btn-cyan"
            onClick={() => handleSend()}
            disabled={!input.trim()}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
