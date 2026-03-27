/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  Check, 
  CheckCircle2, 
  MessageSquare, 
  Zap, 
  Bot, 
  ClipboardList, 
  Users, 
  Clock, 
  ShieldCheck, 
  Globe, 
  TrendingUp, 
  Headphones, 
  Calendar, 
  BarChart3, 
  Layers, 
  Menu, 
  X,
  Plus,
  Box
} from 'lucide-react';
import CallModal from './components/CallModal';
import Background3D from './components/Background3D';
import Phone3D from './components/Phone3D';
import { Canvas } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';

const TiltCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rX = (y - centerY) / 10;
    const rY = (centerX - x) / 10;
    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ rotateX, rotateY }}
      transition={{ type: 'spring', damping: 20, stiffness: 150 }}
      style={{ transformStyle: 'preserve-3d' }}
      className={className}
    >
      <div style={{ transform: 'translateZ(20px)' }}>
        {children}
      </div>
    </motion.div>
  );
};

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    
    const handleMouseOver = (e: MouseEvent) => {
      if ((e.target as HTMLElement).tagName === 'BUTTON' || (e.target as HTMLElement).tagName === 'A') {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 w-4 h-4 bg-accent rounded-full pointer-events-none z-[9999] mix-blend-difference hidden md:block"
      animate={{
        x: position.x - 8,
        y: position.y - 8,
        scale: isHovering ? 2.5 : 1,
      }}
      transition={{ type: 'spring', damping: 20, stiffness: 250, mass: 0.5 }}
    />
  );
};

const Ticker = () => (
  <div className="w-full bg-accent py-3 overflow-hidden whitespace-nowrap border-y border-black/10">
    <motion.div
      animate={{ x: [0, -1000] }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      className="inline-block"
    >
      {[...Array(10)].map((_, i) => (
        <span key={i} className="text-black font-display font-bold text-sm uppercase tracking-widest mx-8">
          Sales Automation · Lead Qualification · Support Triage · Booking Flows · 24/7 Availability ·
        </span>
      ))}
    </motion.div>
  </div>
);

const Navbar = ({ onTalk }: { onTalk: () => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${isScrolled ? 'bg-background/80 backdrop-blur-md border-b border-border py-4' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-black" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">6IX7VEN</span>
          <div className="w-2 h-2 bg-accent rounded-full animate-pulse shadow-[0_0_10px_#C8FF00]" />
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          {['How It Works', 'Industries', 'Why Us'].map((link) => (
            <a key={link} href={`#${link.toLowerCase().replace(/\s+/g, '-')}`} className="text-sm font-medium text-white/60 hover:text-accent transition-colors">
              {link}
            </a>
          ))}
        </div>

        <button 
          onClick={onTalk}
          className="bg-accent text-black font-bold px-6 py-2.5 rounded-full text-sm hover:scale-105 transition-transform active:scale-95"
        >
          Let's Talk
        </button>
      </div>
    </nav>
  );
};

export default function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div className="relative min-h-screen bg-[#050505] overflow-x-hidden grid-bg">
      <Background3D />
      <CustomCursor />
      <Navbar onTalk={() => setIsChatOpen(true)} />
      
      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between relative z-10">
          <motion.div style={{ y, opacity }} className="flex-1 text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
            >
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest text-white/80">
                ● 3 businesses talking to our agent right now
              </span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-8xl font-display font-extrabold leading-[0.9] tracking-tighter mb-8"
            >
              <motion.span
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="inline-block"
              >
                Your Contact Form is
              </motion.span> <br className="hidden md:block" />
              <motion.span
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="text-accent italic inline-block"
              >
                Killing Deals.
              </motion.span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="max-w-2xl mx-auto md:mx-0 text-lg md:text-xl text-white/60 mb-12 leading-relaxed"
            >
              An AI agent that qualifies leads, understands their needs, and briefs your team — automatically.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col md:flex-row items-center gap-6"
            >
              <button 
                onClick={() => setIsChatOpen(true)}
                className="group relative bg-accent text-black font-display font-black text-xl px-10 py-5 rounded-2xl hover:scale-105 transition-all shadow-[0_0_30px_rgba(200,255,0,0.3)]"
              >
                Let's Talk <ArrowRight className="inline-block ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
              <p className="text-sm font-medium text-white/40">
                Trusted by 40+ businesses across <br className="hidden md:block" /> Sales, Support & Booking
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="flex-1 w-full h-[400px] md:h-[600px] relative mt-12 md:mt-0"
          >
            <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <Phone3D />
              <Environment preset="city" />
            </Canvas>
          </motion.div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        
        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.3em] text-white/20 font-bold">Scroll</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-accent to-transparent" />
        </motion.div>
      </section>

      <Ticker />

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-6 bg-card/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 italic">How It Works</h2>
            <p className="text-white/40 max-w-xl mx-auto">We've replaced friction with conversation. Four steps to a better pipeline.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Visitor clicks \"Let's Talk\"", icon: <MessageSquare className="w-8 h-8" />, desc: "A seamless entry point into your sales funnel." },
              { step: "02", title: "AI Agent asks for your details", icon: <Bot className="w-8 h-8" />, desc: "Just your name and number to get started." },
              { step: "03", title: "n8n triggers the call", icon: <Zap className="w-8 h-8" />, desc: "Instant connection between you and our AI." },
              { step: "04", title: "You're on the phone", icon: <Headphones className="w-8 h-8" />, desc: "Discuss your business needs in real-time." }
            ].map((item, i) => (
              <TiltCard 
                key={i}
                className="p-8 bg-background/40 backdrop-blur-md border border-border rounded-3xl hover:border-accent/30 transition-colors group"
              >
                <div className="text-accent font-display font-bold text-4xl mb-6 opacity-20 group-hover:opacity-100 transition-opacity">{item.step}</div>
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent mb-6">
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{item.desc}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TiltCard className="md:col-span-2 p-10 bg-card/40 backdrop-blur-md border border-border rounded-[40px] flex flex-col justify-between overflow-hidden relative group">
              <div className="relative z-10">
                <h3 className="text-3xl font-display font-bold mb-4">Sales Qualification</h3>
                <p className="text-white/40 max-w-md">The agent identifies high-intent leads and books meetings directly in your calendar.</p>
              </div>
              <div className="mt-12 flex gap-4">
                <div className="px-4 py-2 bg-accent/10 border border-accent/20 rounded-full text-accent text-xs font-bold">24/7 Availability</div>
                <div className="px-4 py-2 bg-secondary/10 border border-secondary/20 rounded-full text-secondary text-xs font-bold">CRM Sync</div>
              </div>
              <BarChart3 className="absolute -bottom-10 -right-10 w-64 h-64 text-accent/5 group-hover:text-accent/10 transition-colors" />
            </TiltCard>
            
            <TiltCard className="p-10 bg-accent text-black rounded-[40px] flex flex-col justify-between">
              <Plus className="w-12 h-12 mb-8" />
              <div>
                <h3 className="text-3xl font-display font-bold mb-4">Real-time Conversation</h3>
                <p className="text-black/60">Talk to our AI agent as if you're talking to a human expert.</p>
              </div>
            </TiltCard>

            <TiltCard className="p-10 bg-card/40 backdrop-blur-md border border-border rounded-[40px] flex flex-col justify-between">
              <Headphones className="w-12 h-12 text-secondary mb-8" />
              <div>
                <h3 className="text-2xl font-display font-bold mb-4">Support Triage</h3>
                <p className="text-white/40">Filter common queries before they reach your human team.</p>
              </div>
            </TiltCard>

            <TiltCard className="md:col-span-2 p-10 bg-card/40 backdrop-blur-md border border-border rounded-[40px] flex flex-col md:flex-row items-center gap-10">
              <div className="flex-1">
                <h3 className="text-3xl font-display font-bold mb-4">Instant Callback</h3>
                <p className="text-white/40">Our AI calls you immediately after you provide your number, no more waiting for emails.</p>
              </div>
              <div className="w-full md:w-64 h-48 bg-background/50 border border-border rounded-3xl p-6 flex flex-col gap-4">
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: ['0%', '80%'] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="h-full bg-accent" 
                  />
                </div>
                <div className="w-2/3 h-2 bg-white/5 rounded-full" />
                <div className="w-full h-2 bg-white/5 rounded-full" />
                <div className="mt-auto flex justify-between items-center">
                  <div className="w-8 h-8 rounded-full bg-accent" />
                  <div className="w-24 h-8 rounded-lg bg-white/5" />
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="py-24 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-display font-bold mb-12 italic">Industries We Serve</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {['Real Estate', 'Healthcare', 'SaaS', 'E-commerce', 'Education', 'Legal', 'Hospitality'].map((ind) => (
              <TiltCard key={ind}>
                <button className="px-8 py-4 bg-card/40 backdrop-blur-md border border-border rounded-full text-sm font-bold hover:bg-accent hover:text-black hover:border-accent transition-all">
                  {ind}
                </button>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section id="why-us" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold mb-4">Why Not a Form?</h2>
            <p className="text-white/40">The data doesn't lie. Forms are where leads go to die.</p>
          </div>
          
          <div className="bg-card border border-border rounded-[40px] overflow-hidden">
            <div className="grid grid-cols-2 border-b border-border">
              <div className="p-8 border-r border-border bg-white/5">
                <h4 className="font-display font-bold text-lg mb-2">Static Form</h4>
                <p className="text-xs text-white/40 uppercase tracking-widest">The Old Way</p>
              </div>
              <div className="p-8 bg-accent/5">
                <h4 className="font-display font-bold text-lg text-accent mb-2">Companion Callback</h4>
                <p className="text-xs text-accent/60 uppercase tracking-widest">The Better Way</p>
              </div>
            </div>
            
            {[
              { label: "Engagement", old: "Static & Boring", new: "Dynamic & Interactive" },
              { label: "Response Time", old: "Hours to Days", new: "Instant (Sub-second)" },
              { label: "Qualification", old: "Manual Review", new: "AI-Powered Scoring" },
              { label: "Personalization", old: "Generic", new: "Tailored to User" },
              { label: "Availability", old: "Business Hours", new: "24/7/365" }
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-2 border-b border-border last:border-0">
                <div className="p-6 border-r border-border flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-widest text-white/20 font-bold">{row.label}</span>
                  <span className="text-sm text-white/60">{row.old}</span>
                </div>
                <div className="p-6 flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-widest text-accent/40 font-bold">{row.label}</span>
                  <span className="text-sm text-accent font-bold">{row.new}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto bg-accent rounded-[60px] p-12 md:p-24 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-black text-4xl md:text-7xl font-display font-black mb-8 leading-none">
              Stop losing leads <br /> to bad forms.
            </h2>
            <button 
              onClick={() => setIsChatOpen(true)}
              className="bg-black text-white font-display font-bold text-xl px-12 py-6 rounded-2xl hover:scale-105 transition-transform"
            >
              Talk to Our Agent Now
            </button>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </div>
      </section>

      {/* Webhook Setup Guide */}
      <section id="setup-guide" className="py-24 px-6 border-t border-border bg-white/[0.02]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-12">
            <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent">
              <Box className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-3xl font-display font-bold">Webhook Setup Guide</h2>
              <p className="text-white/40 text-sm">Follow these steps to connect your n8n agent.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-bold text-xs shrink-0">1</div>
                <div>
                  <h4 className="font-bold mb-2">Activate n8n Workflow</h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    In your n8n editor, toggle the switch in the top-right corner to <span className="text-white font-bold">"Active"</span>. 
                    The webhook will only respond to production calls when active.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-bold text-xs shrink-0">2</div>
                <div>
                  <h4 className="font-bold mb-2">Configure Webhook Node</h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Open your Webhook node and set the <span className="text-accent font-bold">HTTP Method</span> to <span className="text-accent font-bold">PUT</span>. 
                    This is required for the current integration to work.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-bold text-xs shrink-0">3</div>
                <div>
                  <h4 className="font-bold mb-2">Copy Production URL</h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Click the <span className="text-white font-bold">"Production URL"</span> tab in the Webhook node and copy the URL. 
                    <span className="text-red-400 block mt-1">⚠️ Do not use the "Test URL" as it will result in a 404 error.</span>
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent font-bold text-xs shrink-0">4</div>
                <div>
                  <h4 className="font-bold mb-2">Update AI Studio Secrets</h4>
                  <p className="text-sm text-white/40 leading-relaxed">
                    Go to the <span className="text-white font-bold">Secrets</span> panel in AI Studio and set <code className="text-accent bg-accent/5 px-1 rounded">N8N_WEBHOOK_URL</code> to your production URL.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-3xl p-8 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-widest text-white/60">Current Status</span>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-border/50">
                  <span className="text-sm text-white/40">Webhook URL</span>
                  <span className="text-sm font-mono text-accent">Configured</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-border/50">
                  <span className="text-sm text-white/40">Method</span>
                  <span className="text-sm font-mono text-accent font-bold">PUT</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-sm text-white/40">Environment</span>
                  <span className="text-sm font-mono text-white/60">Production</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-20">
            <div className="max-w-xs">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-black" />
                </div>
                <span className="font-display font-bold text-xl tracking-tight">6IX7VEN</span>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">
                Premium AI agency building conversational agents that qualify leads and automate business workflows.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-12 md:gap-24">
              <div>
                <h5 className="font-bold text-sm mb-6 uppercase tracking-widest text-white/20">Product</h5>
                <ul className="space-y-4 text-sm text-white/60">
                  <li><a href="#" className="hover:text-accent transition-colors">Features</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Pricing</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Integrations</a></li>
                </ul>
              </div>
              <div>
                <h5 className="font-bold text-sm mb-6 uppercase tracking-widest text-white/20">Company</h5>
                <ul className="space-y-4 text-sm text-white/60">
                  <li><a href="#" className="hover:text-accent transition-colors">About Us</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Contact</a></li>
                </ul>
              </div>
              <div>
                <h5 className="font-bold text-sm mb-6 uppercase tracking-widest text-white/20">Legal</h5>
                <ul className="space-y-4 text-sm text-white/60">
                  <li><a href="#" className="hover:text-accent transition-colors">Privacy</a></li>
                  <li><a href="#" className="hover:text-accent transition-colors">Terms</a></li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-12 border-t border-border/50 text-white/20 text-xs font-bold uppercase tracking-widest">
            <p>© 2026 6IX7VEN Agency. All rights reserved.</p>
            <div className="flex gap-8">
              <a href="#" className="hover:text-accent transition-colors">Twitter</a>
              <a href="#" className="hover:text-accent transition-colors">LinkedIn</a>
              <a href="#" className="hover:text-accent transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>

      <CallModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}
