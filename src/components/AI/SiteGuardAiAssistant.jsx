import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, X, Cpu, CheckCircle2, Key, Settings } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';
import {
  extractAppContext, querySarvamAi,
  INDIC_LANGUAGES, DEFAULT_SARVAM_API_KEY,
} from '../../utils/sarvamApi';

export default function SiteGuardAiAssistant({
  isOpen, onClose, setActiveTab, toggleSiren,
  incidents = [], cameras = [], customZones = [],
}) {
  const [messages, setMessages] = useState([{
    id: 1,
    sender: 'ai',
    text: '**SiteGuard AI** is online and monitoring **Skyline Tower Phase 3**. I have real-time access to all camera feeds, active hazards, crane load, drone telemetry, and worker passports. How can I assist you today?',
    sourceBadge: 'SARVAM AI ENGINE',
    time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
  }]);
  const [input, setInput]         = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [apiKey, setApiKey]       = useState(localStorage.getItem('sarvam_api_key') || DEFAULT_SARVAM_API_KEY);
  const [lang, setLang]           = useState('en-IN');
  const [showConfig, setShowConfig] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages, isThinking]);

  const saveApiKey = (key) => { setApiKey(key); localStorage.setItem('sarvam_api_key', key); };

  const quickPrompts = [
    '🔍 Audit active hazards',
    '🚁 Drone patrol status',
    '🏗️ Crane load check',
    '📋 OSHA compliance summary',
    '🚨 Site safety status',
  ];

  const handleSend = async (text) => {
    const query = (text || input).trim();
    if (!query) return;

    soundFx.playClick();
    setMessages((prev) => [...prev, {
      id: Date.now(), sender:'user', text: query,
      time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
    }]);
    if (!text) setInput('');
    setIsThinking(true);

    const appContext = extractAppContext({ incidents, cameras, customZones });
    const q = query.toLowerCase();
    let executedAction = '';

    if (q.includes('drone') || q.includes('aerial')) {
      setActiveTab('drone');
      executedAction = 'Switched to Drone Patrol Monitor';
    } else if (q.includes('crane') || q.includes('load') || q.includes('equipment')) {
      setActiveTab('crane');
      executedAction = 'Switched to Crane Telemetry';
    } else if (q.includes('siren') || q.includes('alarm')) {
      toggleSiren();
      executedAction = 'Toggled Emergency Siren';
    } else if (q.includes('hazard') || q.includes('audit') || q.includes('incident') || q.includes('violation')) {
      setActiveTab('alerts');
      executedAction = 'Opened Incidents & Alert Feed';
    } else if (q.includes('compliance') || q.includes('osha') || q.includes('report')) {
      setActiveTab('compliance');
      executedAction = 'Navigated to Compliance Reports';
    } else if (q.includes('worker') || q.includes('passport')) {
      setActiveTab('workers');
      executedAction = 'Opened Worker Safety Passports';
    }

    try {
      const res = await querySarvamAi({ apiKey, query, appContext, language: lang });
      soundFx.playChime();
      setIsThinking(false);
      setMessages((prev) => [...prev, {
        id: Date.now() + 1, sender:'ai',
        text: res.text, sourceBadge: res.source,
        executedAction,
        time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
      }]);
    } catch {
      setIsThinking(false);
      setMessages((prev) => [...prev, {
        id: Date.now() + 1, sender:'ai',
        text: `⚠️ **Sarvam AI Notice:** Query processed using cached telemetry. ${appContext.metrics.activeAlertsCount} active hazards currently monitored.`,
        sourceBadge: 'SARVAM AI FALLBACK',
        executedAction,
        time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
      }]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="ai-assistant-overlay" role="dialog" aria-modal="true" aria-label="SiteGuard AI Assistant">
      {/* Backdrop click to close */}
      <div style={{ flex:1 }} onClick={onClose} />

      <div className="ai-assistant-drawer glass-panel glow-border-cyan">

        {/* Header */}
        <div className="ai-header">
          <div className="ai-title-wrap">
            <div className="ai-avatar-pulse">
              <Cpu style={{ width:18, height:18, color:'var(--cyan)' }} />
            </div>
            <div>
              <h3 className="ai-title flex items-center gap-2">
                SiteGuard AI Co-Pilot
                <span className="badge badge-cyan" style={{ fontSize:'0.58rem' }}>
                  <Sparkles style={{ width:10, height:10, color:'var(--amber)' }} />
                  SARVAM AI
                </span>
              </h3>
              <p className="ai-subtitle">Live telemetry + Indic Sarvam API</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              style={{ width:30, height:30, borderRadius:'var(--radius-sm)', background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)', color:'var(--cyan)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}
              title="API Settings"
              onClick={() => { soundFx.playClick(); setShowConfig(!showConfig); }}
              aria-label="API settings"
            >
              <Settings style={{ width:14, height:14 }} />
            </button>
            <button
              style={{ width:30, height:30, borderRadius:'var(--radius-sm)', background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)', color:'var(--text-muted)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.15s' }}
              onClick={onClose}
              aria-label="Close assistant"
            >
              <X style={{ width:15, height:15 }} />
            </button>
          </div>
        </div>

        {/* Config panel */}
        {showConfig && (
          <div style={{ padding:'0.75rem', background:'var(--bg-input)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'0.72rem', fontFamily:'var(--font-mono)', display:'flex', flexDirection:'column', gap:'0.5rem', flexShrink:0 }}>
            <div className="flex items-center justify-between">
              <span style={{ fontWeight:700, color:'var(--cyan)', display:'flex', alignItems:'center', gap:'0.35rem' }}>
                <Key style={{ width:12, height:12 }} /> Sarvam AI API Key
              </span>
              <span style={{ fontSize:'0.6rem', color:'var(--text-muted)' }}>api.sarvam.ai</span>
            </div>
            <input
              type="password"
              style={{ background:'var(--bg-base)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'0.38rem 0.5rem', color:'var(--text-primary)', fontSize:'0.72rem', outline:'none', width:'100%' }}
              placeholder="Enter Sarvam API Key…"
              value={apiKey}
              onChange={(e) => saveApiKey(e.target.value)}
              aria-label="Sarvam API key"
            />
            <select
              style={{ background:'var(--bg-base)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'0.38rem 0.5rem', color:'var(--text-primary)', fontSize:'0.72rem', outline:'none' }}
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label="Language preference"
            >
              {INDIC_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Quick prompts */}
        <div className="ai-quick-prompts">
          {quickPrompts.map((p, i) => (
            <button key={i} className="quick-prompt-btn" onClick={() => handleSend(p)}>{p}</button>
          ))}
        </div>

        {/* Messages */}
        <div className="ai-messages-container">
          {messages.map((msg) => (
            <div key={msg.id} className={`ai-message-row ${msg.sender === 'user' ? 'msg-user' : 'msg-ai'}`}>
              {msg.sender === 'ai' && (
                <div className="msg-avatar">
                  <Bot style={{ width:14, height:14, color:'var(--cyan)' }} />
                </div>
              )}
              <div className="msg-bubble">
                <div>
                  {msg.text.split('**').map((part, i) =>
                    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                  )}
                </div>
                {msg.sourceBadge && (
                  <span style={{ display:'block', fontSize:'0.58rem', fontFamily:'var(--font-mono)', color:'var(--cyan)', opacity:0.7, marginTop:'0.3rem' }}>
                    ⚡ {msg.sourceBadge}
                  </span>
                )}
                {msg.executedAction && (
                  <div className="msg-executed-badge">
                    <CheckCircle2 style={{ width:11, height:11 }} />
                    {msg.executedAction}
                  </div>
                )}
                <span className="msg-timestamp">{msg.time}</span>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="ai-message-row msg-ai">
              <div className="msg-avatar">
                <Sparkles style={{ width:13, height:13, color:'var(--cyan)', animation:'spin 1s linear infinite' }} />
              </div>
              <div className="msg-bubble thinking-bubble">
                <span className="pulse-dot" />
                <span className="pulse-dot" />
                <span className="pulse-dot" />
                <span style={{ fontSize:'0.7rem', fontFamily:'var(--font-mono)', color:'var(--cyan)', marginLeft:'0.35rem' }}>
                  Querying Sarvam AI…
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="ai-input-wrap">
          <input
            type="text"
            className="ai-input-field"
            placeholder="Ask about site safety, hazards, crane load…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            aria-label="AI assistant input"
          />
          <button
            className="ai-send-btn"
            onClick={() => handleSend()}
            disabled={!input.trim()}
            aria-label="Send message"
          >
            <Send style={{ width:15, height:15 }} />
          </button>
        </div>
      </div>
    </div>
  );
}
