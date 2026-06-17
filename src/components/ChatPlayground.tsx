/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  Trash2, 
  Sliders, 
  Cpu, 
  Sparkles, 
  HelpCircle, 
  ArrowRight, 
  Info, 
  X,
  RefreshCw,
  Smile,
  Paperclip,
  Check,
  Play
} from 'lucide-react';
import { 
  ChatMessage, 
  NormalizationConfig, 
  Intent 
} from '../types';
import { matchInputToIntent, PRESET_BOTS } from '../data/defaultRules';

interface ChatPlaygroundProps {
  activePresetId: string;
  onPresetChange: (presetId: string) => void;
  intents: Intent[];
  fallbackResponses: string[];
  normalizationConfig: NormalizationConfig;
  onNormalizationConfigChange: (config: NormalizationConfig) => void;
}

interface AttachmentFile {
  name: string;
  size: string;
  type: string;
  url?: string;
}

export default function ChatPlayground({
  activePresetId,
  onPresetChange,
  intents,
  fallbackResponses,
  normalizationConfig,
  onNormalizationConfigChange
}: ChatPlaygroundProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<ChatMessage | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedFile, setSelectedFile] = useState<AttachmentFile | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load correct initial bot greeting and resets flow
  useEffect(() => {
    handleResetConversation();
  }, [activePresetId]);

  // Scroll to bottom when messages list updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleResetConversation = () => {
    const active = PRESET_BOTS.find(b => b.id === activePresetId) || PRESET_BOTS[0];
    
    // Customize greeting to fit the mockup precisely
    let greetingText = "Hi there! I am your automated rule-based assistant. Switch presets above or type a message below, and I will instantly parse it using predefined keyword rules!";
    
    if (activePresetId === 'faq_bot') {
      greetingText = "Hi there! Nice yo see you 😊\nWe have a 10% promo code for new customers! Would you like to get one now? 🛍️";
    } else if (activePresetId === 'it_support') {
      greetingText = "Hello! IT automated triage online. 🖥️\nAre you experiencing WiFi issues, locked out of passwords, or experiencing computer freezes? Select an option or describe your issue!";
    } else if (activePresetId === 'pizza_bot') {
      greetingText = "Welcome to Artisan Pizzas! 🍕 Ready to order supreme slices? Ask for 'menu', 'delivery status', or closing times!";
    }

    setMessages([
      {
        id: 'init-greeting',
        sender: 'bot',
        text: greetingText,
        timestamp: new Date()
      }
    ]);
    setSelectedMatch(null);
    setSelectedFile(null);
  };

  const handleSendMessage = async (textToSend: string, attachmentObj?: AttachmentFile) => {
    if (!textToSend.trim() && !attachmentObj) return;

    const userMsgId = `u-${Date.now()}`;
    const messageText = textToSend;
    
    // If an attachment is present, we document it in the string if needed, or render special attachment preview
    const userMessage: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: messageText,
      timestamp: new Date()
    };

    // Store custom attached metadata inside the message block if there's any
    if (attachmentObj) {
      (userMessage as any).attachment = attachmentObj;
    }

    const currentHistory = [...messages, userMessage];

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setSelectedFile(null);
    setIsTyping(true);

    const queryToCheck = textToSend || (attachmentObj ? `upload file ${attachmentObj.name}` : '');
    
    // Evaluate rule matching on normalized strings
    const result = matchInputToIntent(
      queryToCheck,
      intents,
      normalizationConfig,
      fallbackResponses
    );

    let botReply = '';

    if (result.matched && result.intentId) {
      // Specific custom responses for "Yes, sure!" or "No, thanks!" if triggered to look highly intelligent
      const lowerNormalized = textToSend.toLowerCase().trim();
      if (lowerNormalized.includes('yes sure') || lowerNormalized.includes('yes, sure')) {
        botReply = "Fantastic! 🎉 Use discount coupon code PROMO10 at checkout to claim your 10% premium reduction. Let me know if there's anything else I can search for!";
      } else if (lowerNormalized.includes('no thanks') || lowerNormalized.includes('no, thanks')) {
        botReply = "No problem at all! 😊 Let me know if you would like to test other intent rules or toggle different bot profiles above.";
      } else {
        const matchedIntent = intents.find(i => i.id === result.intentId);
        if (matchedIntent && matchedIntent.responses.length > 0) {
          const randomIndex = Math.floor(Math.random() * matchedIntent.responses.length);
          botReply = matchedIntent.responses[randomIndex];
        } else {
          botReply = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
        }
      }
    } else {
      // Handle common simple responses even if not explicit in database to keep mock feel flawless
      const lowerVal = queryToCheck.toLowerCase().trim();
      if (lowerVal.includes('popular products') || lowerVal.includes('most popular')) {
        botReply = "Our most popular selections are Pepperoni Double Spark, Margherita Supreme Cream, and Italian BBQ Wilds! Ask about our Store Hours to plan your meal! 🍕";
        result.matched = true;
        result.intentId = "popular_products_inject";
        result.intentName = "Popular Products (Inject)";
        result.confidenceScore = 0.95;
      }
    }

    // If no rule matches, invoke intelligent fallback using server-side Gemini AI proxy
    if (!botReply) {
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: queryToCheck,
            presetId: activePresetId,
            history: currentHistory.map(m => ({ sender: m.sender, text: m.text }))
          })
        });

        if (response.ok) {
          const data = await response.json();
          botReply = data.reply;
          result.matched = true;
          result.intentId = "gemini_ai_fallback";
          result.intentName = "Gemini AI Support Fallback";
          result.confidenceScore = 0.99; // Highly confident LLM synthesis
        } else {
          throw new Error("API server responded with error status");
        }
      } catch (err) {
        console.error("Failed to query intelligent fallback API:", err);
        // Serve a standard random fallback response if both rules and Gemini fail
        botReply = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
      }
    } else {
      // Add a microscopic realistic instant-feedback delay for rule-based matching
      await new Promise(resolve => setTimeout(resolve, 80));
    }

    const botMsgId = `b-${Date.now()}`;
    const botMessage: ChatMessage = {
      id: botMsgId,
      sender: 'bot',
      text: botReply,
      timestamp: new Date(),
      matchDetails: result
    };

    setMessages(prev => [...prev, botMessage]);
    setSelectedMatch(botMessage); // Open the inspect drawer
    setIsTyping(false);

    // Trigger custom UI flow highlight event
    const event = new CustomEvent('chatbot-match', { detail: result });
    window.dispatchEvent(event);
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeStr = (file.size / 1024).toFixed(1) + ' KB';
    const fakeAttachment: AttachmentFile = {
      name: file.name,
      size: sizeStr,
      type: file.type,
      // If it is an image, build an object URL
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    };

    setSelectedFile(fakeAttachment);
    
    // Clear the file input ready for the next one
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEmojiClick = (emoji: string) => {
    setInputValue(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const activePreset = PRESET_BOTS.find(b => b.id === activePresetId) || PRESET_BOTS[0];

  const emojis = ['😊', '🛍️', '🍕', '💻', '👍', '🎉', '🔥', '💡', '❤️', '👏', '⭐', '✨'];

  return (
    <div className="flex flex-col h-full bg-[#E5D5FC] border border-ink p-4 lg:p-6 rounded-none relative select-none overflow-hidden justify-between">
      {/* Absolute background decoration pattern */}
      <div className="absolute inset-0 bg-[#E5D5FC] opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#640DFB 1px, transparent 1px)', backgroundSize: '16px 16px' }} />

      {/* Control Strip Row at top */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-ink p-2.5 z-10 shadow-[4px_4px_0px_rgba(0,0,0,0.15)] rounded-none shrink-0 mb-3">
        {/* Preset Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          {PRESET_BOTS.map(bot => (
            <button
              key={bot.id}
              onClick={() => onPresetChange(bot.id)}
              className={`px-2 py-0.5 text-[9px] font-bold font-mono tracking-wider transition-all border ${
                activePresetId === bot.id
                  ? 'bg-[#640DFB] text-white border-[#640DFB]'
                  : 'bg-white text-ink border-ink hover:bg-violet-50'
              }`}
            >
              {bot.name.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-2">
          {/* Normalization Trigger Toggles (Simplified display) */}
          <button
            onClick={() => onNormalizationConfigChange({ ...normalizationConfig, exactWordMatch: !normalizationConfig.exactWordMatch })}
            className={`px-2 py-0.5 text-[9px] font-bold font-mono border transition-all ${
              normalizationConfig.exactWordMatch 
                ? 'bg-ink text-white border-ink' 
                : 'bg-white text-ink/65 border-ink/40 hover:bg-gray-100'
            }`}
            title="Toggle word character boundary regex constraints"
          >
            Boundary_Bounds (\b): {normalizationConfig.exactWordMatch ? 'ON' : 'OFF'}
          </button>

          {/* Guidelines Switcher */}
          <button
            onClick={() => setShowAnnotations(prev => !prev)}
            className={`px-2 py-0.5 text-[9px] font-bold font-mono border transition-[#640DFB] ${
              showAnnotations 
                ? 'bg-purple-800 text-white border-purple-800 shadow-[2px_2px_0px_#1A1A1A]' 
                : 'bg-white text-purple-800 border-purple-800 hover:bg-violet-50'
            }`}
          >
            {showAnnotations ? 'Disable Annotations' : 'Enable Annotations'}
          </button>
        </div>
      </div>

      {/* Outer Workspace Frame (Renders the widget floating precisely in center) */}
      <div className="flex-1 flex items-center justify-center relative min-h-0 py-2">
        
        {/* DESIGN ANNOTATION LABELS OVERLAYS (Visible only in showAnnotations, and layout xl sized) */}
        {showAnnotations && !isMinimized && (
          <div className="hidden xl:block absolute inset-0 pointer-events-none z-10 w-full h-full text-black">
            
            {/* 1. Name */}
            <div className="absolute top-[3%] left-[-4%] flex items-center gap-1.5">
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Name</span>
              <div className="w-16 h-[1px] border-t border-dashed border-ink/40"></div>
            </div>

            {/* 2. Chatbot Icon */}
            <div className="absolute top-[8%] left-[-11%] flex items-center gap-1.5">
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Chatbot Icon</span>
              <div className="w-10 h-[1px] border-t border-dashed border-ink/40"></div>
            </div>

            {/* 3. Online status */}
            <div className="absolute top-[17%] left-[-13%] flex items-center gap-1.5">
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Online status</span>
              <div className="w-12 h-[1px] border-t border-dashed border-ink/40"></div>
            </div>

            {/* 4. Chat refresh button */}
            <div className="absolute top-[2%] right-[-10%] flex items-center gap-1.5">
              <div className="w-12 h-[1px] border-t border-dashed border-ink/40"></div>
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Chat refresh button</span>
            </div>

            {/* 5. Minimize button */}
            <div className="absolute top-[7%] right-[-14%] flex items-center gap-1.5">
              <div className="w-8 h-[1px] border-t border-dashed border-ink/40"></div>
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Minimize widget</span>
            </div>

            {/* 6. Conversation history scrollbar */}
            <div className="absolute top-[28%] right-[-19%] flex items-center gap-1.5">
              <div className="w-14 h-[1px] border-t border-dashed border-ink/40"></div>
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Conversation scrollbar</span>
            </div>

            {/* 7. Chatbot messages */}
            <div className="absolute top-[34%] left-[-21%] flex items-center gap-1.5">
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Chatbot messages</span>
              <div className="w-18 h-[1px] border-t border-dashed border-ink/40"></div>
            </div>

            {/* 8. Quick reply buttons */}
            <div className="absolute top-[48%] right-[-17%] flex items-center gap-1.5">
              <div className="w-16 h-[1px] border-t border-dashed border-ink/40"></div>
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Quick reply buttons</span>
            </div>

            {/* 9. Suggested reply */}
            <div className="absolute top-[61%] right-[-14%] flex items-center gap-1.5">
              <div className="w-10 h-[1px] border-t border-dashed border-ink/40"></div>
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Suggested reply</span>
            </div>

            {/* 10. Message input text field */}
            <div className="absolute bottom-[16%] left-[-23%] flex items-center gap-1.5">
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Message input text field</span>
              <div className="w-16 h-[1px] border-t border-dashed border-ink/40"></div>
            </div>

            {/* 11. Send button */}
            <div className="absolute bottom-[17%] right-[-10%] flex items-center gap-1.5">
              <div className="w-12 h-[1px] border-t border-dashed border-[#1A1A1A]/40"></div>
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Send button</span>
            </div>

            {/* 12. Emoji selection */}
            <div className="absolute bottom-[7%] left-[-16%] flex items-center gap-1.5">
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Emoji selection</span>
              <div className="w-14 h-[1px] border-t border-dashed border-ink/40"></div>
            </div>

            {/* 13. Attachments */}
            <div className="absolute bottom-[2%] left-[-13%] flex items-center gap-1.5">
              <span className="bg-white border border-ink text-[10px] font-bold px-2 py-0.5 shadow-sm rounded-none">Attachments</span>
              <div className="w-16 h-[1px] border-t border-dashed border-ink/40"></div>
            </div>

          </div>
        )}

        {/* CHATBOT WIDGET CONTAINER */}
        {!isMinimized ? (
          <div 
            id="chatbot-widget-block"
            className="w-full max-w-[370px] h-[490px] bg-white rounded-[24px] shadow-[0_15px_35px_rgba(95,13,251,0.12),0_5px_15px_rgba(0,0,0,0.06)] border border-gray-100/80 flex flex-col overflow-hidden relative transition-all duration-300"
          >
            {/* Widget Top Header */}
            <div className="px-5 py-3.5 border-b border-gray-100 bg-white flex items-center justify-between shrink-0">
              {/* Bot Info block */}
              <div className="flex items-center gap-3">
                {/* Custom Gradient Avatar Speech Shape */}
                <div id="target-chatbot-icon" className="w-9 h-9 bg-gradient-to-tr from-[#640DFB] to-[#9345FF] rounded-full flex items-center justify-center text-white shadow-sm shrink-0">
                  <MessageSquare className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 id="target-chatbot-name" className="text-[13px] font-bold text-gray-950 font-sans tracking-wide">
                    {activePreset.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium">Active Rule Agent</p>
                </div>
              </div>

              {/* Action Tools */}
              <div className="flex items-center gap-1.5">
                {/* Refresh chat */}
                <button
                  id="target-refresh-button"
                  onClick={handleResetConversation}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#640DFB] hover:bg-violet-50 transition-colors cursor-pointer"
                  title="Refresh and clear dialogue"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                {/* Minimise / close */}
                <button
                  id="target-close-button"
                  onClick={() => setIsMinimized(true)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  title="Minimize chatbot widget"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Custom File Upload Hidden Input Element */}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileChange} 
            />

            {/* Chat Conversation History Area */}
            <div 
              id="conversation-history-flow" 
              className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-white custom-scrollbar"
            >
              {/* Central Historic Date Divider */}
              <div className="flex items-center justify-center my-2.5">
                <div className="h-[1px] bg-gray-100 flex-1"></div>
                <span className="text-[9px] font-bold text-gray-400 px-3 uppercase tracking-wider font-mono">
                  June 17, 2026
                </span>
                <div className="h-[1px] bg-gray-100 flex-1"></div>
              </div>

              {/* Online status indicator in dialogue */}
              <div id="target-online-status" className="flex items-center justify-start py-0.5 select-none text-emerald-600 text-[10px] font-bold font-mono tracking-wide">
                <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block animate-ping mr-2"></span>
                <span>• We're online ...</span>
              </div>

              {/* Message nodes mapping */}
              {messages.map((msg, i) => (
                <div key={msg.id} className="space-y-3">
                  <div
                    className={`flex items-start max-w-[85%] ${
                      msg.sender === 'user' ? 'ml-auto justify-end' : 'justify-start'
                    }`}
                  >
                    <div className="flex flex-col">
                      {/* Message Bubble Item */}
                      <div
                        id={msg.sender === 'bot' && i === 0 ? "target-first-message" : undefined}
                        className={`px-4 py-2.5 text-[12.5px] leading-relaxed font-sans shadow-subtle ${
                          msg.sender === 'user'
                            ? 'bg-[#640DFB] text-white rounded-[20px] rounded-tr-sm'
                            : 'bg-[#F0F2F5] text-gray-800 rounded-[20px] rounded-tl-sm'
                        }`}
                        style={{ whiteSpace: 'pre-line' }}
                      >
                        {msg.text}

                        {/* Custom Attached File Node Preview */}
                        {(msg as any).attachment && (
                          <div className="mt-2 bg-white/10 p-2 border border-white/20 rounded-md flex items-center gap-2 max-w-[220px]">
                            {/* If item image, render miniature image */}
                            {(msg as any).attachment.url ? (
                              <img 
                                src={(msg as any).attachment.url} 
                                alt="attached document" 
                                className="w-10 h-10 object-cover rounded-sm border border-white/15"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="bg-white/20 p-1.5 rounded-sm">
                                <Paperclip className="w-5 h-5 text-white" />
                              </div>
                            )}
                            <div className="truncate text-left select-none text-white text-[10px]">
                              <p className="font-semibold truncate leading-tight">{(msg as any).attachment.name}</p>
                              <p className="opacity-75 leading-none mt-0.5">{(msg as any).attachment.size}</p>
                            </div>
                          </div>
                        )}
                        
                        {/* Audit Rule Log Triggers inside bubble bounds */}
                        {msg.sender === 'bot' && msg.matchDetails && (
                          <div 
                            onClick={() => setSelectedMatch(msg)}
                            className="mt-2.5 pt-1.5 border-t border-gray-400/20 flex items-center justify-between text-[9px] text-gray-500 hover:text-[#640DFB] font-mono cursor-pointer transition-colors"
                          >
                            <span className="font-bold flex items-center gap-1">
                              <Cpu className="w-2.5 h-2.5" />
                              {msg.matchDetails.matched ? 'Matrix Match' : 'Fallback'}
                            </span>
                            <span className="underline font-bold uppercase tracking-wider">
                              [Inspect]
                            </span>
                          </div>
                        )}
                        
                      </div>

                      {/* Message timestamp metadata row */}
                      <div className={`mt-1 text-[9px] text-gray-400 font-mono tracking-tight flex items-center ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <span>{msg.sender === 'user' ? 'You' : 'Bot'}</span>
                        <span className="mx-1">•</span>
                        <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>

                  {/* Render Quick Reply Pill buttons only beneath specific greeting or bot messages */}
                  {msg.sender === 'bot' && i === 0 && activePresetId === 'faq_bot' && (
                    <div id="target-quick-replies" className="flex flex-wrap gap-2 pt-1 justify-start ml-2 pl-1 select-none">
                      <button
                        onClick={() => handleSendMessage("Yes, sure!")}
                        className="bg-[#640DFB] text-white font-bold hover:bg-[#520bc7] text-[11px] px-4.5 py-2.5 rounded-full transition-all shadow-md shadow-violet-100 cursor-pointer flex items-center gap-1.5"
                      >
                        Yes, sure!
                      </button>
                      
                      <button
                        onClick={() => handleSendMessage("No, thanks!")}
                        className="bg-white text-[#640DFB] border border-[#640DFB] hover:bg-violet-50 font-bold text-[11px] px-4.5 py-2.5 rounded-full transition-all cursor-pointer"
                      >
                        No, thanks!
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {/* Bot typing simulator */}
              {isTyping && (
                <div className="flex items-start max-w-[85%] justify-start animate-fade-in">
                  <div className="flex flex-col">
                    <div className="px-4 py-3 bg-[#F0F2F5] text-gray-500 rounded-[20px] rounded-tl-sm flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}

              {/* Suggested Reply Large pill (centered or aligned inside history) */}
              {messages.length > 0 && !isTyping && (
                <div id="target-suggested-reply" className="flex justify-center pt-2 pb-1 select-none">
                  <button
                    onClick={() => handleSendMessage("What are your most popular products?")}
                    className="border border-[#640DFB]/30 bg-violet-50/20 text-[#640DFB] hover:bg-violet-50 text-[11px] font-bold px-4.5 py-2.5 rounded-full text-center transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(95,13,251,0.04)]"
                  >
                    What are your most popular products?
                  </button>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Selected attached local file indicator tab */}
            {selectedFile && (
              <div className="px-5 py-2 bg-violet-50 border-t border-gray-100 flex items-center justify-between shrink-0 animate-fade-in select-none">
                <div className="flex items-center gap-2 truncate">
                  <Paperclip className="w-4 h-4 text-[#640DFB]" />
                  <span className="text-[11px] font-bold text-gray-700 truncate">{selectedFile.name} ({selectedFile.size})</span>
                </div>
                <button 
                  onClick={() => setSelectedFile(null)} 
                  className="text-gray-400 hover:text-[#640DFB]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Input Form Module */}
            <div className="px-5 py-3 border-t border-gray-100 bg-white flex flex-col gap-2 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputValue, selectedFile || undefined);
                }}
                className="flex items-center bg-[#F0F2F5] rounded-full px-4 py-2 hover:bg-[#eaeaea] transition-colors"
              >
                {/* Input Textbox */}
                <input
                  id="target-input-field"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Enter message"
                  className="flex-1 bg-transparent text-gray-800 placeholder-gray-400 text-[12.5px] focus:outline-none focus:ring-0 mr-2"
                />

                {/* Submit button */}
                <button
                  id="target-send-button"
                  type="submit"
                  disabled={!inputValue.trim() && !selectedFile}
                  className="text-[#640DFB] disabled:text-gray-300 transition-all cursor-pointer disabled:cursor-not-allowed shrink-0"
                  title="Send message"
                >
                  <Send className="w-4.5 h-4.5 transform rotate-0" />
                </button>
              </form>

              {/* Bottom bar with Emoji selector & Attachments clipper */}
              <div className="flex items-center justify-between px-1 relative select-none">
                <div className="flex items-center gap-3">
                  {/* Emoji Trigger Icon Face */}
                  <div className="relative">
                    <button
                      id="target-emoji-button"
                      type="button"
                      onClick={() => setShowEmojiPicker(prev => !prev)}
                      className="text-gray-400 hover:text-[#640DFB] transition-colors cursor-pointer py-1"
                      title="Insert emoji"
                    >
                      <Smile className="w-4.5 h-4.5" />
                    </button>

                    {/* Emoji list micropopover box */}
                    {showEmojiPicker && (
                      <div className="absolute bottom-8 left-0 bg-white border border-gray-150 p-2 shadow-xl rounded-xl grid grid-cols-4 gap-1.5 z-20 w-[124px] animate-fade-in">
                        {emojis.map(em => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => handleEmojiClick(em)}
                            className="text-[14px] hover:scale-125 transition-transform"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Attachment Clip icon */}
                  <button
                    id="target-attachments-button"
                    type="button"
                    onClick={handleAttachClick}
                    className="text-gray-400 hover:text-[#640DFB] transition-colors cursor-pointer py-1"
                    title="Attach file document"
                  >
                    <Paperclip className="w-4.5 h-4.5" />
                  </button>
                </div>

                {/* Clear Chat auxiliary option */}
                <button
                  type="button"
                  onClick={handleResetConversation}
                  className="text-[10px] text-gray-400 hover:text-rose-500 font-bold transition-colors cursor-pointer flex items-center gap-1"
                  title="Reset conversation flow"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear stream</span>
                </button>
              </div>

            </div>

          </div>
        ) : (
          /* MINIMIZED STATE LAUNCHER WITH WIDGET SPEECH BUBBLE BADGE */
          <div 
            id="minimized-chat-launcher"
            className="flex flex-col items-center justify-center animate-bounce-short z-20"
          >
            <button
              onClick={() => setIsMinimized(false)}
              className="w-16 h-16 bg-gradient-to-tr from-[#640DFB] to-[#9345FF] rounded-full flex items-center justify-center text-white shadow-[0_10px_25px_rgba(100,13,251,0.35)] hover:scale-105 hover:shadow-[0_12px_30px_rgba(100,13,251,0.45)] transition-all cursor-pointer relative"
              title="Maximize Chatbot Widget"
            >
              <MessageSquare className="w-7 h-7" />
              {/* Pulsing notifications round point */}
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 border-2 border-[#E5D5FC] rounded-full flex items-center justify-center text-[9px] font-black text-white font-mono animate-pulse">
                1
              </span>
            </button>
            <span className="mt-3 text-[11px] font-bold text-purple-950 bg-white/80 px-3 py-1 border border-purple-200 shadow-sm rounded-full tracking-wider font-mono">
              Open {activePreset.name}
            </span>
          </div>
        )}

      </div>

      {/* Live Matching Debugger Drawer */}
      {selectedMatch && !isMinimized && (
        <div id="inspector-drawer" className="bg-white border border-ink p-3 shrink-0 z-1 z-10 shadow-[4px_4px_0px_#1A1A1A] rounded-none mt-2">
          <div className="flex items-center justify-between mb-2 pb-1 border-b border-gray-100 select-none">
            <h3 className="text-[10px] font-bold font-mono text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 animate-spin" /> Live Pattern Match Diagnostic Logger
            </h3>
            <button 
              onClick={() => setSelectedMatch(null)}
              className="text-gray-400 hover:text-rose-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-[10.5px] font-mono text-gray-800 space-y-1 bg-[#F9FAFB] p-2.5 border border-gray-200">
            <div className="truncate">
              <span className="text-gray-400 uppercase font-semibold">Submitted query:</span>{" "}
              <b className="text-gray-900">"{selectedMatch.text}"</b>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 my-1 py-1 border-y border-gray-100">
              <div>
                <span className="text-gray-400 uppercase font-semibold">Post-Normal:</span>{" "}
                <code className="bg-violet-50 text-[#640DFB] font-bold px-1.5 py-0.5 border border-violet-100">
                  "{selectedMatch.matchDetails?.normalizedInput || ''}"
                </code>
              </div>
              <div>
                <span className="text-gray-400 uppercase font-semibold">Latency:</span>{" "}
                <b className="text-emerald-700 font-black">{selectedMatch.matchDetails?.searchDurationMs || 0} ms</b>
              </div>
            </div>

            <div className="space-y-0.5 pt-0.5">
              {selectedMatch.matchDetails?.matched ? (
                <>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-gray-400 uppercase font-semibold">INTENT HIGH-MATCH:</span>{" "}
                    <span className="text-[#640DFB] font-extrabold bg-violet-50 border border-violet-100 px-1.5 py-0.2">
                      {selectedMatch.matchDetails.intentName}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    <span className="text-gray-400 uppercase font-semibold">REGEX KEY:</span>{" "}
                    <code className="text-indigo-800 bg-gray-100 px-1.5 py-0.2 font-bold break-all">
                      "{selectedMatch.matchDetails.matchedPattern}"
                    </code>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    <span className="text-gray-400 uppercase font-semibold">Calculated Score Value:</span>{" "}
                    <b className="text-emerald-700 font-mono">{(selectedMatch.matchDetails.confidenceScore * 100).toFixed(0)}% accuracy strength</b>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-1 text-rose-700 font-bold">
                  <Info className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>Unregistered query parameter. Routed automatically to fallback pool.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
