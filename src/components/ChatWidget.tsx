import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Mic, X, Minus, Send, CheckCircle2, Bot } from 'lucide-react';

interface Message {
  id: string;
  type: 'bot' | 'user';
  text: string;
  timestamp: Date;
}

const QUESTIONS = [
  "What's your name?",
  "And what's your phone number? Our AI will give you a call right away to discuss your needs."
];

interface ChatWidgetProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const TypewriterText = ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText((prev) => prev + text.charAt(index));
        index++;
      } else {
        clearInterval(interval);
        onComplete?.();
      }
    }, 20);
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayedText}</span>;
};

export default function ChatWidget({ isOpen, setIsOpen }: ChatWidgetProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      text: "Hi! I'm Companion. I'm here to help you automate your business with AI.",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [formData, setFormData] = useState<any>({});
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen && messages.length === 1) {
      const timer = setTimeout(() => {
        askNextQuestion();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const askNextQuestion = () => {
    if (currentStep < QUESTIONS.length) {
      setIsTyping(true);
      setTimeout(() => {
        const botMsg: Message = {
          id: Date.now().toString(),
          type: 'bot',
          text: QUESTIONS[currentStep],
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
      }, 1500);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping || isCompleted) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      type: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    // Store data based on step
    const stepKeys = ['name', 'phone'];
    const currentKey = stepKeys[currentStep];
    setFormData((prev: any) => ({ ...prev, [currentKey]: inputValue }));

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
      setTimeout(() => {
        askNextQuestion();
      }, 1000);
    } else {
      // Final step completed
      setIsTyping(true);
      setTimeout(async () => {
        setIsTyping(false);
        setIsCompleted(true);
        
        // Final success message
        const successMsg: Message = {
          id: Date.now().toString(),
          type: 'bot',
          text: "Perfect! Stay close to your phone. Our AI is preparing your call right now.",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, successMsg]);

        // Send to Webhook
        await sendToN8N({
          ...formData,
          phone: inputValue,
          messages: messages.concat(userMsg).map(m => `[${m.type.toUpperCase()}] ${m.text}`)
        });
      }, 1500);
    }
  };

  const sendToN8N = async (data: any) => {
    console.log('Sending to n8n:', data);
    // In a real scenario, replace 'YOUR_N8N_WEBHOOK_URL' with the actual URL
    try {
      const response = await fetch('https://n8n.6ix7ven.agency/webhook/companion-hire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return response.ok;
    } catch (e) {
      console.error('Webhook failed', e);
      return false;
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="mb-4 w-[360px] h-[520px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-background border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20">
                  <Bot className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm leading-tight">Companion</h3>
                  <p className="text-[10px] text-secondary uppercase tracking-wider font-bold">AI Business Consultant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/5 rounded transition-colors">
                  <Minus className="w-4 h-4 text-white/50" />
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/5 rounded transition-colors">
                  <X className="w-4 h-4 text-white/50" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                      msg.type === 'user'
                        ? 'bg-accent text-black font-medium rounded-tr-none'
                        : 'bg-white/5 text-white border border-white/10 rounded-tl-none'
                    }`}
                  >
                    {msg.type === 'bot' ? <TypewriterText text={msg.text} /> : msg.text}
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none flex gap-1">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              )}
              {isCompleted && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-4 gap-2 text-accent"
                >
                  <CheckCircle2 className="w-12 h-12" />
                  <p className="text-xs font-bold uppercase tracking-widest">Brief Sent Successfully</p>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-background border-t border-border">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={isCompleted ? "Conversation ended" : "Type your answer..."}
                  disabled={isCompleted}
                  className="w-full bg-white/5 border border-border rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-accent transition-colors disabled:opacity-50"
                />
                <button
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isCompleted}
                  className="absolute right-2 p-2 bg-accent text-black rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <div className="relative group">
        <div className="absolute -top-12 right-0 bg-white text-black text-[10px] font-bold px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
          Talk to our AI Agent
          <div className="absolute bottom-[-4px] right-4 w-2 h-2 bg-white rotate-45" />
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative w-16 h-16 bg-accent rounded-full flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-transform"
        >
          <div className="absolute inset-0 rounded-full border-2 border-accent animate-pulse-ring" />
          {isOpen ? (
            <X className="w-8 h-8 text-black" />
          ) : (
            <div className="flex items-center justify-center">
              <MessageSquare className="w-7 h-7 text-black absolute" />
              <Mic className="w-4 h-4 text-black absolute translate-x-3 -translate-y-3" />
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
