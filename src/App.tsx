import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { 
  Cpu, 
  Sparkles, 
  Eye, 
  EyeOff, 
  SlidersHorizontal, 
  RotateCcw, 
  Flame,
  MessageSquare,
  Network
} from 'lucide-react';
import { Intent, NormalizationConfig, ChatMessage } from './types';
import { PRESET_BOTS, matchInputToIntent } from './data/defaultRules';
import ChatPlayground from './components/ChatPlayground';
import LoginPage from './components/LoginPage';

const STORAGE_PREFIX = 'rulebot_intents_v2_';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('');
  const [activePresetId, setActivePresetId] = useState<string>('faq_bot');
  const [currentIntents, setCurrentIntents] = useState<Intent[]>([]);
  const [showAnnotations, setShowAnnotations] = useState<boolean>(true);
  const [lastMatchEvent, setLastMatchEvent] = useState<any>(null);

  const [normalizationConfig, setNormalizationConfig] = useState<NormalizationConfig>({
    lowercase: true,
    stripPunctuation: true,
    exactWordMatch: false,
    stemWords: false
  });

  const activePreset = PRESET_BOTS.find(b => b.id === activePresetId) || PRESET_BOTS[0];

  // Sync current intents from storage
  useEffect(() => {
    const key = STORAGE_PREFIX + activePresetId;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setCurrentIntents(JSON.parse(stored));
      } catch (err) {
        console.error('Failed reading chatbot intents cache', err);
        setCurrentIntents(activePreset.intents);
      }
    } else {
      setCurrentIntents(activePreset.intents);
    }
  }, [activePresetId]);

  // Listener for dynamic chatbot matching event highlights
  useEffect(() => {
    const handleMatch = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setLastMatchEvent(customEvent.detail);
      }
    };
    window.addEventListener('chatbot-match', handleMatch);
    return () => window.removeEventListener('chatbot-match', handleMatch);
  }, []);

  // SVG Line overlay calculations
  const [linePoints, setLinePoints] = useState<Array<{
    id: string;
    label: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  }>>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  const coordsMapping = [
    { id: 'name', label: 'Name', labelId: 'label-name', targetId: 'target-chatbot-name', side: 'left' },
    { id: 'icon', label: 'Chatbot Icon', labelId: 'label-icon', targetId: 'target-chatbot-icon', side: 'left' },
    { id: 'online', label: 'Online status', labelId: 'label-online', targetId: 'target-online-status', side: 'left' },
    { id: 'messages', label: 'Chatbot messages', labelId: 'label-messages', targetId: 'target-first-message', side: 'left' },
    { id: 'input', label: 'Message input text field', labelId: 'label-input', targetId: 'target-input-field', side: 'left' },
    { id: 'emoji', label: 'Emoji selection', labelId: 'label-emoji', targetId: 'target-emoji-button', side: 'left' },
    { id: 'attachments', label: 'Attachments', labelId: 'label-attachments', targetId: 'target-attachments-button', side: 'left' },
    
    { id: 'refresh', label: 'Chat refresh button', labelId: 'label-refresh', targetId: 'target-refresh-button', side: 'right' },
    { id: 'minimize', label: 'Button for minimizing the widget', labelId: 'label-minimize', targetId: 'target-close-button', side: 'right' },
    { id: 'scrollbar', label: 'Conversation history scrollbar', labelId: 'label-scrollbar', targetId: 'conversation-history-flow', side: 'right' },
    { id: 'quick-replies', label: 'Quick reply buttons', labelId: 'label-quick-replies', targetId: 'target-quick-replies', side: 'right' },
    { id: 'suggested-reply', label: 'Suggested reply', labelId: 'label-suggested-reply', targetId: 'target-suggested-reply', side: 'right' },
    { id: 'send', label: 'Send button', labelId: 'label-send', targetId: 'target-send-button', side: 'right' }
  ];

  const updateLinePositions = () => {
    if (!containerRef.current || !showAnnotations) {
      setLinePoints([]);
      return;
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const calculatedPoints = coordsMapping.map(item => {
      const labelEl = document.getElementById(item.labelId);
      const targetEl = document.getElementById(item.targetId);

      if (!labelEl || !targetEl) return null;

      const labelRect = labelEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      // Ensure elements are fully visible and placed to connect correctly
      const x1 = (labelRect.left + labelRect.right) / 2 - containerRect.left;
      const y1 = (labelRect.top + labelRect.bottom) / 2 - containerRect.top;

      let x2 = (targetRect.left + targetRect.right) / 2 - containerRect.left;
      let y2 = (targetRect.top + targetRect.bottom) / 2 - containerRect.top;

      // Adjust target line endpoints visually for better aesthetic spacing
      if (item.side === 'left') {
        x2 = targetRect.left - containerRect.left;
      } else {
        x2 = targetRect.right - containerRect.left;
      }

      // Special overrides for scrollbar targeting and specific icons
      if (item.id === 'scrollbar') {
        x2 = targetRect.right - containerRect.left - 4; // Inside scrolltrack
        y2 = targetRect.top + 80 - containerRect.top;   // Slide partway down
      }

      return {
        id: item.id,
        label: item.label,
        x1,
        y1,
        x2,
        y2
      };
    }).filter(Boolean) as any[];

    setLinePoints(calculatedPoints);
  };

  // Re-run connection lines mapping on window resize, or after small intervals of changes
  useLayoutEffect(() => {
    updateLinePositions();
    window.addEventListener('resize', updateLinePositions);
    const timer = setTimeout(updateLinePositions, 100);
    return () => {
      window.removeEventListener('resize', updateLinePositions);
      clearTimeout(timer);
    };
  }, [showAnnotations, activePresetId, lastMatchEvent]);

  // Recalculate if parent list contents update
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      updateLinePositions();
    });
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [showAnnotations]);

  if (!isLoggedIn) {
    return (
      <LoginPage 
        onLoginSuccess={(email, role) => {
          setIsLoggedIn(true);
          setUserEmail(email);
          setUserRole(role);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#E7DBFC] flex flex-col text-gray-900 font-sans selection:bg-[#640DFB] selection:text-white relative overflow-x-hidden">
      
      {/* Repeating lavender dot pattern resembling blueprint paper mockups */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.25]"
        style={{ 
          backgroundImage: 'radial-gradient(#640DFB 1.5px, transparent 1.5px)', 
          backgroundSize: '24px 24px' 
        }} 
      />

      {/* Modern Control Banner, floating sleekly */}
      <nav className="relative z-20 w-full max-w-6xl mx-auto px-4 pt-6 shrink-0 flex flex-wrap gap-4 items-center justify-between">
        
        {/* Preset switchers & Branding */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-900/10 px-3 py-1.5 shadow-sm rounded-full">
            <Flame className="w-4 h-4 text-[#640DFB] animate-pulse" />
            <span className="text-[11px] font-black uppercase tracking-wider font-mono text-gray-700">Preset Agent:</span>
            <div className="flex items-center gap-1.5">
              {PRESET_BOTS.map(bot => (
                <button
                  key={bot.id}
                  onClick={() => {
                    setActivePresetId(bot.id);
                    setLastMatchEvent(null);
                  }}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                    activePresetId === bot.id
                      ? 'bg-[#640DFB] text-white shadow-sm'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  {bot.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visibility controllers for guideline overlays */}
        <div className="flex items-center gap-2.5">
          {/* User Sign In Badge metadata */}
          <div className="hidden sm:flex items-center gap-2 bg-white border border-gray-900/10 px-3 py-1.5 shadow-sm rounded-full text-[10px] font-mono">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="text-gray-700 font-bold max-w-[140px] truncate">{userEmail}</span>
            <span className="bg-purple-100 text-[#640DFB] text-[8.5px] font-black px-1.5 py-0.2 rounded font-sans uppercase">
              {userRole}
            </span>
          </div>

          {/* Sign Out Trigger Button */}
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setUserEmail('');
              setUserRole('');
            }}
            className="cursor-pointer inline-flex items-center bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-1.5 rounded-full text-[10.5px] font-bold font-mono transition-all"
            title="Sign out of sandbox session"
          >
            Sign Out
          </button>

          <button
            onClick={() => setShowAnnotations(prev => !prev)}
            className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-bold border font-mono transition-all ${
              showAnnotations
                ? 'bg-[#640DFB] text-white border-[#640DFB] shadow-sm'
                : 'bg-white hover:bg-gray-100 text-gray-700 border-gray-200'
            }`}
          >
            {showAnnotations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showAnnotations ? 'Annotations: ON' : 'Annotations: OFF'}
          </button>
        </div>
      </nav>

      {/* Main Single-View Interactive Dashboard Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 flex flex-col justify-center relative z-10 min-h-0">
        
        {/* Top Header Label in original image */}
        <div className="text-center mb-8 shrink-0">
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-gray-950 font-sans uppercase">
            Chatbot user interface design
          </h1>
          <p className="text-xs sm:text-sm text-purple-900/60 font-medium font-mono tracking-widest uppercase mt-2">
            interactive specifications diagram & runtime blueprint
          </p>
        </div>

        {/* The Master Annotation Map container */}
        <div 
          ref={containerRef}
          className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center min-h-0"
        >
          {/* Dynamic SVG Connectors Layer (Only visible on lg screens when annotations are active) */}
          {showAnnotations && linePoints.length > 0 && (
            <svg className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none z-10">
              <defs>
                <marker
                  id="dot"
                  viewBox="0 0 10 10"
                  refX="5"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                >
                  <circle cx="5" cy="5" r="3" fill="#000000" />
                </marker>
              </defs>
              {linePoints.map(point => (
                <g key={point.id}>
                  {/* Subtle highlight path */}
                  <line
                    x1={point.x1}
                    y1={point.y1}
                    x2={point.x2}
                    y2={point.y2}
                    stroke="#D2B9FC"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="opacity-40 animate-pulse"
                  />
                  {/* Dotted primary line */}
                  <line
                    x1={point.x1}
                    y1={point.y1}
                    x2={point.x2}
                    y2={point.y2}
                    stroke="#000000"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                  {/* Endpoint target indicator circle */}
                  <circle
                    cx={point.x2}
                    cy={point.y2}
                    r="4"
                    fill="#000000"
                    className="animate-ping opacity-75"
                    style={{ animationDuration: '3s' }}
                  />
                  <circle
                    cx={point.x2}
                    cy={point.y2}
                    r="3.5"
                    fill="#000000"
                  />
                </g>
              ))}
            </svg>
          )}

          {/* LEFT COLUMN: GUIDES RAIL */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-4 h-full py-6 select-none relative z-20">
            {showAnnotations ? (
              <div className="flex flex-col gap-6 lg:gap-11 text-right max-w-xs justify-center h-full">
                
                {/* 1. Name */}
                <div id="item-name" className="flex items-center gap-2 justify-end group transition-all">
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Name
                  </span>
                  <span id="label-name" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                </div>

                {/* 2. Chatbot Icon */}
                <div id="item-icon" className="flex items-center gap-2 justify-end group transition-all">
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Chatbot Icon
                  </span>
                  <span id="label-icon" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                </div>

                {/* 3. Online status */}
                <div id="item-online" className="flex items-center gap-2 justify-end group transition-all">
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Online status
                  </span>
                  <span id="label-online" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                </div>

                {/* 4. Chatbot messages */}
                <div id="item-messages" className="flex items-center gap-2 justify-end group transition-all">
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Chatbot messages
                  </span>
                  <span id="label-messages" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                </div>

                {/* 5. Message input text field */}
                <div id="item-input" className="flex items-center gap-2 justify-end group transition-all">
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Message input text field
                  </span>
                  <span id="label-input" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                </div>

                {/* 6. Emoji selection */}
                <div id="item-emoji" className="flex items-center gap-2 justify-end group transition-all">
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Emoji selection
                  </span>
                  <span id="label-emoji" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                </div>

                {/* 7. Attachments */}
                <div id="item-attachments" className="flex items-center gap-2 justify-end group transition-all">
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Attachments
                  </span>
                  <span id="label-attachments" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                </div>

              </div>
            ) : (
              <div className="hidden lg:flex flex-col items-end justify-center h-full pr-4 text-right">
                <span className="text-[10px] font-bold tracking-widest text-[#640DFB]/40 uppercase font-mono">
                  [ Annotations Restricted ]
                </span>
                <p className="text-[11px] text-gray-400 mt-2 max-w-[180px]">
                  Flick annotations switch on top and explore point specifications diagram overlay.
                </p>
              </div>
            )}
          </div>

          {/* MIDDLE COLUMN: THE CHATBOT PLATFORM CARD (Takes center stage) */}
          <div className="lg:col-span-6 flex justify-center py-2 relative z-30">
            <div className="w-full max-w-[370px] drop-shadow-[0_25px_45px_rgba(95,13,251,0.18)]">
              <ChatPlayground
                activePresetId={activePresetId}
                onPresetChange={setActivePresetId}
                intents={currentIntents}
                fallbackResponses={activePreset.fallbackResponses}
                normalizationConfig={normalizationConfig}
                onNormalizationConfigChange={setNormalizationConfig}
              />
            </div>
          </div>

          {/* RIGHT COLUMN: GUIDES RAIL */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-4 h-full py-6 select-none relative z-20">
            {showAnnotations ? (
              <div className="flex flex-col gap-6 lg:gap-11 text-left max-w-xs justify-center h-full">
                
                {/* 8. Chat refresh button */}
                <div id="item-refresh" className="flex items-center gap-2 justify-start group transition-all">
                  <span id="label-refresh" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide font-sans">
                    Chat refresh button
                  </span>
                </div>

                {/* 9. Button for minimizing the widget */}
                <div id="item-minimize" className="flex items-center gap-2 justify-start group transition-all">
                  <span id="label-minimize" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Button for minimizing the widget
                  </span>
                </div>

                {/* 10. Conversation history scrollbar */}
                <div id="item-scrollbar" className="flex items-center gap-2 justify-start group transition-all">
                  <span id="label-scrollbar" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide font-sans">
                    Conversation history scrollbar
                  </span>
                </div>

                {/* 11. Quick reply buttons */}
                <div id="item-quick-replies" className="flex items-center gap-2 justify-start group transition-all">
                  <span id="label-quick-replies" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Quick reply buttons
                  </span>
                </div>

                {/* 12. Suggested reply */}
                <div id="item-suggested-reply" className="flex items-center gap-2 justify-start group transition-all">
                  <span id="label-suggested-reply" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Suggested reply
                  </span>
                </div>

                {/* 13. Send button */}
                <div id="item-send" className="flex items-center gap-2 justify-start group transition-all">
                  <span id="label-send" className="w-2.5 h-2.5 rounded-full bg-black shrink-0 border-2 border-white shadow-sm" />
                  <span className="text-xs font-bold text-gray-900 bg-white/50 hover:bg-white px-2.5 py-1 border border-transparent hover:border-[#640DFB]/20 rounded-md transition-colors font-sans tracking-wide">
                    Send button
                  </span>
                </div>

              </div>
            ) : (
              <div className="hidden lg:flex flex-col items-start justify-center h-full pl-4 text-left">
                <span className="text-[10px] font-bold tracking-widest text-[#640DFB]/40 uppercase font-mono">
                  [ Standalone Preview Mode ]
                </span>
                <p className="text-[11px] text-gray-400 mt-2 max-w-[180px]">
                  Play with the active chatbot widget like a real customer without the layout lines or labels.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Real-time Match Diagnostics Dashboard at bottom */}
        <div className="mt-12 bg-white border border-gray-150 rounded-2xl p-5 shadow-[0_4px_20px_rgba(100,13,251,0.05)] select-none shrink-0 max-w-6xl w-full mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-150 pb-3 mb-4 gap-4">
            <div>
              <h2 className="text-sm font-bold tracking-wider font-sans text-gray-950 uppercase flex items-center gap-2">
                <Cpu className="w-4.5 h-4.5 text-[#640DFB]" /> Natural Language Processing Diagnostics Logger
              </h2>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Displays real-time matching metrics of whatever you submit inside the chat stream.
              </p>
            </div>

            {/* Config overrides panel in diagnostic bar */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10.5px] font-black uppercase tracking-wider text-gray-400 font-mono">Normalizers:</span>
              
              <button
                onClick={() => setNormalizationConfig(prev => ({ ...prev, lowercase: !prev.lowercase }))}
                className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                  normalizationConfig.lowercase ? 'bg-[#640DFB]/10 hover:bg-[#640DFB]/15 text-[#640DFB] border-[#640DFB]/20' : 'bg-gray-50 text-gray-400 border-gray-200'
                }`}
              >
                Lowercase: {normalizationConfig.lowercase ? 'ON' : 'OFF'}
              </button>

              <button
                onClick={() => setNormalizationConfig(prev => ({ ...prev, stripPunctuation: !prev.stripPunctuation }))}
                className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                  normalizationConfig.stripPunctuation ? 'bg-[#640DFB]/10 hover:bg-[#640DFB]/15 text-[#640DFB] border-[#640DFB]/20' : 'bg-gray-50 text-gray-400 border-gray-200'
                }`}
              >
                Strip Punc: {normalizationConfig.stripPunctuation ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Core Analytics stream block */}
          {lastMatchEvent ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in font-mono">
              
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100/80">
                <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Normalized Input Phrase</span>
                <span className="text-xs font-bold text-gray-800 break-all block mt-1.5 bg-white px-2 py-1 rounded border border-gray-150">
                  {lastMatchEvent.normalizedInput ? `"${lastMatchEvent.normalizedInput}"` : '—'}
                </span>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100/80">
                <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Rule Match Intent</span>
                {lastMatchEvent.matched ? (
                  <span className="text-xs font-black text-[#640DFB] block mt-1.5">
                    {lastMatchEvent.intentName || 'Unnamed Intent'}
                  </span>
                ) : (
                  <span className="text-xs font-black text-rose-600 block mt-1.5">
                    Fallback Handler
                  </span>
                )}
              </div>

              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100/80">
                <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider block">Match Pattern Anchor</span>
                <span className="text-xs font-bold text-gray-700 block mt-1.5 truncate">
                  {lastMatchEvent.matchedPattern ? `"${lastMatchEvent.matchedPattern}"` : 'Fallback Trigger'}
                </span>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100/80">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-gray-400 uppercase font-black tracking-wider">Metrics</span>
                  <span className="text-[9px] font-black text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded">
                    PROCESSED
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2.5">
                  <span className="text-xs text-gray-500">Latency:</span>
                  <span className="text-xs font-bold text-gray-900">{lastMatchEvent.searchDurationMs || 0.1} ms</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-500">Confidence Score:</span>
                  <span className="text-xs font-bold text-emerald-700">
                    {lastMatchEvent.matched ? `${Math.round(lastMatchEvent.confidenceScore * 100)}% Match` : '0% (Standard Call)'}
                  </span>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center select-none">
              <Network className="w-10 h-10 text-gray-300 animate-pulse" />
              <p className="text-xs font-semibold text-gray-400 mt-2 font-mono uppercase tracking-wider">
                Waiting for custom user signals ...
              </p>
              <p className="text-[11px] text-gray-400 mt-1 max-w-md">
                Type or submit quick messages above so the regex pattern matching engine calculates execution metrics live.
              </p>
            </div>
          )}
        </div>

      </main>

      {/* Styled Footer Credit */}
      <footer className="relative z-10 py-6 border-t border-gray-950/5 text-center shrink-0">
        <p className="text-[11px] font-mono text-purple-900/40 uppercase tracking-widest leading-none">
          chatbot design sandbox • June 2026
        </p>
      </footer>

    </div>
  );
}
