import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Mic, MicOff, Send, X, Bot, User, Loader2, Volume2, VolumeX } from 'lucide-react';
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";

const MODEL_TEXT = "gemini-3-flash-preview";
const MODEL_LIVE = "gemini-3.1-flash-live-preview";

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm your MAYDAY AI assistant. How can I help you protect your property today?" }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const liveSessionRef = useRef<any>(null);
  const audioQueueRef = useRef<Float32Array[]>([]);
  const isPlayingRef = useRef(false);

  // Scroll to bottom on new message
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // --- Text Chat Logic ---
  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = { role: 'user', text: inputText };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const chat = ai.chats.create({
        model: MODEL_TEXT,
        config: {
          systemInstruction: "You are the MAYDAY Pest Control AI assistant. You are professional, elite, and helpful. You help users with pest control inquiries, booking information, and general pest advice. Our phone is +16472446425, address is 11 Foundry Ave, Toronto. We offer on-site services and require appointments. Be concise and premium in tone.",
        },
      });

      const response = await chat.sendMessage({ message: inputText });
      setMessages(prev => [...prev, { role: 'model', text: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  // --- Live Voice Logic ---
  const startLiveMode = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Initialize Audio
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

      const session = await ai.live.connect({
        model: MODEL_LIVE,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are the MAYDAY Pest Control Voice Agent. You are professional and helpful. Speak naturally and concisely. Help users with pest control needs. Our phone is +16472446425, address is 11 Foundry Ave, Toronto. We offer on-site services and require appointments.",
        },
        callbacks: {
          onopen: () => {
            console.log("Live session opened");
            setIsListening(true);
            source.connect(processorRef.current!);
            processorRef.current!.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
              const base64Data = message.serverContent.modelTurn.parts[0].inlineData.data;
              const binaryString = atob(base64Data);
              const bytes = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
              }
              const pcmData = new Int16Array(bytes.buffer);
              const float32Data = new Float32Array(pcmData.length);
              for (let i = 0; i < pcmData.length; i++) {
                float32Data[i] = pcmData[i] / 32768.0;
              }
              audioQueueRef.current.push(float32Data);
              if (!isPlayingRef.current) playNextInQueue();
            }
            
            if (message.serverContent?.interrupted) {
              audioQueueRef.current = [];
              isPlayingRef.current = false;
              setIsSpeaking(false);
            }

            if (message.serverContent?.turnComplete) {
                // Turn finished
            }
          },
          onclose: () => {
            stopLiveMode();
          },
          onerror: (e) => {
            console.error("Live error:", e);
            stopLiveMode();
          }
        }
      });

      liveSessionRef.current = session;

      processorRef.current.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 32767;
        }
        const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
        session.sendRealtimeInput({
          audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
        });
      };

      setIsLiveMode(true);
    } catch (error) {
      console.error("Live mode error:", error);
      alert("Could not access microphone or connect to AI.");
    }
  };

  const playNextInQueue = () => {
    if (audioQueueRef.current.length === 0 || !audioContextRef.current) {
      isPlayingRef.current = false;
      setIsSpeaking(false);
      return;
    }

    isPlayingRef.current = true;
    setIsSpeaking(true);
    const data = audioQueueRef.current.shift()!;
    const buffer = audioContextRef.current.createBuffer(1, data.length, 16000);
    buffer.getChannelData(0).set(data);
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.onended = () => playNextInQueue();
    source.start();
  };

  const stopLiveMode = () => {
    setIsLiveMode(false);
    setIsListening(false);
    setIsSpeaking(false);
    
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (liveSessionRef.current) {
      liveSessionRef.current.close();
      liveSessionRef.current = null;
    }
    audioQueueRef.current = [];
    isPlayingRef.current = false;
  };

  const toggleLiveMode = () => {
    if (isLiveMode) {
      stopLiveMode();
    } else {
      startLiveMode();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="glass-card w-[350px] md:w-[400px] h-[500px] rounded-2xl flex flex-col overflow-hidden shadow-2xl mb-4"
          >
            {/* Header */}
            <div className="bg-premium-red p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="text-white w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm uppercase tracking-widest">MAYDAY AI</h3>
                  <span className="text-[10px] text-white/70 uppercase tracking-tighter">Always on call</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={toggleLiveMode}
                  className={`p-2 rounded-full transition-all ${isLiveMode ? 'bg-white text-premium-red animate-pulse' : 'bg-white/10 text-white hover:bg-white/20'}`}
                  title={isLiveMode ? "Stop Voice Mode" : "Start Voice Mode"}
                >
                  {isLiveMode ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
                <button onClick={() => setIsOpen(false)} className="text-white hover:opacity-70">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden flex flex-col bg-black/80">
              {isLiveMode ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
                  <div className="relative">
                    <motion.div 
                      animate={{ scale: isSpeaking ? [1, 1.2, 1] : 1 }}
                      transition={{ repeat: Infinity, duration: 1 }}
                      className={`w-24 h-24 rounded-full flex items-center justify-center ${isSpeaking ? 'bg-premium-red' : 'bg-charcoal'}`}
                    >
                      {isSpeaking ? <Volume2 className="w-10 h-10 text-white" /> : <Mic className="w-10 h-10 text-gold" />}
                    </motion.div>
                    {isListening && !isSpeaking && (
                      <div className="absolute -inset-4 border-2 border-gold/30 rounded-full animate-ping"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2 uppercase tracking-widest">
                      {isSpeaking ? "AI is Speaking..." : "Listening..."}
                    </h4>
                    <p className="text-gray-400 text-sm">
                      {isSpeaking ? "The agent is responding to your request." : "Speak naturally, I'm here to help."}
                    </p>
                  </div>
                  <button 
                    onClick={stopLiveMode}
                    className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    Switch to Text Chat
                  </button>
                </div>
              ) : (
                <>
                  <div 
                    ref={chatContainerRef}
                    className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide"
                  >
                    {messages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex gap-2 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-gold' : 'bg-premium-red'}`}>
                            {msg.role === 'user' ? <User className="w-4 h-4 text-black" /> : <Bot className="w-4 h-4 text-white" />}
                          </div>
                          <div className={`p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-gold text-black rounded-tr-none' : 'bg-charcoal text-white rounded-tl-none border border-white/10'}`}>
                            {msg.text}
                          </div>
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="flex gap-2 items-center text-gray-500">
                          <div className="w-8 h-8 rounded-full bg-premium-red flex items-center justify-center">
                            <Bot className="w-4 h-4 text-white" />
                          </div>
                          <Loader2 className="w-4 h-4 animate-spin" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input */}
                  <div className="p-4 border-t border-white/10 bg-charcoal/50">
                    <div className="relative">
                      <input 
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type your message..."
                        className="w-full bg-black/50 border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm text-white focus:border-gold outline-none transition-all"
                      />
                      <button 
                        onClick={handleSendMessage}
                        disabled={!inputText.trim() || isTyping}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-premium-red text-white rounded-full flex items-center justify-center hover:bg-red-700 disabled:opacity-50 transition-all"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all ${isOpen ? 'bg-charcoal text-white' : 'bg-premium-red text-white'}`}
      >
        {isOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
      </motion.button>
    </div>
  );
};
