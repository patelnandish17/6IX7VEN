import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Phone, CheckCircle2, Loader2, ArrowRight, Shield, Zap } from 'lucide-react';

type ModalState = 'idle' | 'calling' | 'nudge' | 'success';

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CallModal({ isOpen, onClose }: CallModalProps) {
  const [state, setState] = useState<ModalState>('idle');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isOpen) {
      // Reset state when closed
      setState('idle');
      setPhoneNumber('');
      setError(false);
      if (timerRef.current) clearTimeout(timerRef.current);
    }
  }, [isOpen]);

  const handlePhoneChange = (e: any) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setPhoneNumber(value);
      setError(false);
    }
  };

  const triggerN8NCall = async (num: string) => {
    const formatted = `+91${num}`;

    try {
      const response = await fetch('/api/call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: formatted
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        return { success: true, ...data };
      } else {
        return { success: false, error: data.error || 'Webhook failed' };
      }
    } catch (error) {
      console.error('Webhook failed:', error);
      return { success: false, error: 'Network error. Check your internet connection.' };
    }
  };

  const handleCallMe = async () => {
    if (phoneNumber.length !== 10) {
      setError('Please enter a valid 10-digit number');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    setError(null);
    setState('calling');
    
    const result = await triggerN8NCall(phoneNumber);
    
    if (!result || !result.success) {
      setState('idle');
      setError(result?.error || 'Could not connect to n8n. Check your Webhook URL.');
      setIsShaking(true);
      return;
    }

    // If a redirect URL is provided in the environment, redirect after a short delay
    if (result.redirectUrl) {
      setTimeout(() => {
        window.location.href = result.redirectUrl;
      }, 2000); // 2 second delay so they see the "Calling you" state
      return;
    }

    // Start 30s timer for nudge if no redirect
    timerRef.current = setTimeout(() => {
      setState('nudge');
    }, 30000);
  };

  const handleTryAgain = () => {
    setState('idle');
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleFinished = () => {
    setState('success');
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleDemo = () => {
    onClose();
    const demoSection = document.getElementById('industries');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20, rotateX: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20, rotateX: -10 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
        className="relative w-full max-w-md bg-card/90 backdrop-blur-xl border border-border rounded-[32px] overflow-hidden shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5 text-white/40" />
        </button>

        <div className="p-10 pt-12">
          <AnimatePresence mode="wait">
            {state === 'idle' && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-6">
                  <span className="text-3xl">🎙️</span>
                </div>
                
                <h2 className="text-2xl font-display font-bold mb-3">Talk to Our AI Agent</h2>
                <p className="text-white/40 text-sm leading-relaxed mb-8 max-w-[280px]">
                  Our agent calls you in seconds and understands your business needs in under 3 minutes.
                </p>

                <div className={`w-full flex items-center bg-background border ${error ? 'border-red-500' : 'border-border'} rounded-2xl p-4 mb-4 transition-all ${isShaking ? 'animate-shake' : ''} transform-gpu hover:translate-z-4 focus-within:translate-z-6 shadow-xl`}>
                  <div className="flex items-center gap-2 pr-4 border-r border-border mr-4">
                    <span className="text-lg">🇮🇳</span>
                    <span className="font-bold">+91</span>
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    onKeyDown={(e) => e.key === 'Enter' && handleCallMe()}
                    placeholder="Enter phone number"
                    className="flex-1 bg-transparent outline-none text-lg placeholder:text-white/20"
                  />
                </div>
                
                {error && (
                  <p className="text-red-500 text-xs mb-4 px-2 text-center leading-tight">{error}</p>
                )}

                <button
                  onClick={handleCallMe}
                  disabled={!phoneNumber}
                  className="w-full bg-accent text-black font-display font-black text-lg py-5 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_30px_rgba(200,255,0,0.3)] disabled:opacity-50 disabled:hover:scale-100 mb-8 transform-gpu hover:translate-z-10"
                >
                  <Phone className="w-5 h-5 inline-block mr-2 fill-current" />
                  Call Me Now
                </button>

                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="flex items-center justify-between w-full pt-4 border-t border-border/50">
                    <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-bold uppercase tracking-wider">
                      <Zap className="w-3 h-3 text-accent" />
                      Avg call: 2 min 40 sec
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-bold uppercase tracking-wider">
                      <Shield className="w-3 h-3 text-accent" />
                      Your number is never shared
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {state === 'calling' && (
              <motion.div
                key="calling"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center text-center"
              >
                <motion.div 
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotateY: [0, 180, 360]
                  }}
                  transition={{ 
                    scale: { duration: 2, repeat: Infinity },
                    rotateY: { duration: 4, repeat: Infinity, ease: "linear" }
                  }}
                  className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(200,255,0,0.5)] transform-gpu"
                >
                  <Phone className="w-10 h-10 text-black fill-current" />
                </motion.div>

                <h2 className="text-2xl font-display font-bold mb-8">Calling you now...</h2>

                <div className="w-full h-2 bg-background border border-border rounded-full overflow-hidden mb-8">
                  <motion.div
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="w-1/2 h-full bg-accent"
                  />
                </div>

                <p className="text-accent font-bold mb-8">Dialing +91 {phoneNumber}</p>

                <p className="text-white/40 text-sm leading-relaxed mb-12">
                  Our AI agent will ask you 5 quick questions about your business. Keep your phone nearby!
                </p>

                <button
                  onClick={handleTryAgain}
                  className="text-white/40 hover:text-white text-sm transition-colors"
                >
                  ✕ Cancel
                </button>
              </motion.div>
            )}

            {state === 'nudge' && (
              <motion.div
                key="nudge"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center text-center"
              >
                <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mb-8">
                  <span className="text-4xl">📱</span>
                </div>

                <h2 className="text-2xl font-display font-bold mb-4">Check your phone!</h2>
                
                <p className="text-white/60 text-sm leading-relaxed mb-12">
                  Your phone should be ringing now. Pick up to talk to our AI agent.
                </p>

                <div className="flex flex-col gap-4 w-full mb-8">
                  <button
                    onClick={handleFinished}
                    className="w-full bg-accent text-black font-display font-black text-lg py-5 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    I've finished my call
                  </button>
                  
                  <button
                    onClick={handleTryAgain}
                    className="w-full bg-white/5 border border-border text-white font-bold py-4 rounded-xl hover:bg-white/10 transition-colors text-sm"
                  >
                    🔄 Try Again
                  </button>
                </div>

                <p className="text-white/20 text-[10px] uppercase tracking-widest font-bold">Not ringing?</p>
              </motion.div>
            )}

            {state === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12, stiffness: 200 }}
                  className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(200,255,0,0.3)]"
                >
                  <CheckCircle2 className="w-10 h-10 text-black" />
                </motion.div>

                <h2 className="text-2xl font-display font-bold mb-4">Brief received!</h2>
                
                <p className="text-white/40 text-sm leading-relaxed mb-12">
                  Our AI agent captured your business needs. Our team will send you a custom plan within 24 hours.
                </p>

                <button
                  onClick={handleDemo}
                  className="w-full bg-white/5 border border-border text-white font-display font-bold text-lg py-5 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center group"
                >
                  Try an Industry Demo
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
      `}</style>
    </div>
  );
}
