import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Briefcase, 
    ChevronDown, 
    Upload, 
    FileText, 
    Mic, 
    ArrowRight,
    X,
    Volume2,
    VolumeX,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateContent } from '@/lib/gemini';
import { toast } from 'sonner';

export default function InterviewPractice() {
    const [isConfiguring, setIsConfiguring] = useState(true);
    const [isActive, setIsActive] = useState(false);
    const [status, setStatus] = useState('idle');
    const [transcript, setTranscript] = useState('');
    const [aiResponse, setAiResponse] = useState('');
    const [isMuted, setIsMuted] = useState(false);

    // Configuration State
    const [role, setRole] = useState('');
    const [company, setCompany] = useState('');
    const [scenario, setScenario] = useState('full'); // full, technical, behavioral
    const [language, setLanguage] = useState('en-US');
    const [resumeSource, setResumeSource] = useState('text'); // text, upload
    const [resumeText, setResumeText] = useState('');
    const [jdSource, setJdSource] = useState('text'); // text, upload
    const [jdText, setJdText] = useState('');

    const languages = [
        { code: 'en-US', name: 'English (US)' },
        { code: 'en-GB', name: 'English (UK)' },
        { code: 'hi-IN', name: 'Hindi' },
        { code: 'ne-NP', name: 'Nepali' }
    ];

    const startSession = () => {
        if (!role || !company) {
            toast.error("Please provide the role and company name.");
            return;
        }
        setIsConfiguring(false);
        setIsActive(true);
        setStatus('idle');
        
        const initialPrompt = `Welcome to your interview practice for the ${role} position at ${company}. We'll conduct a ${scenario} interview. Let's start with a classic: Tell me about yourself.`;
        speakResponse(initialPrompt);
        setAiResponse(initialPrompt);
    };

    const speakResponse = (text) => {
        if (isMuted) {
            setStatus('idle');
            return;
        }
        setStatus('speaking');
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = () => setStatus('idle');
        window.speechSynthesis.speak(utterance);
    };

    const stopSession = () => {
        setIsActive(false);
        setIsConfiguring(true);
        setStatus('idle');
        window.speechSynthesis.cancel();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10 pb-20">
            <header className="text-center space-y-4">
                <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-black tracking-tight"
                >
                    Interview Practice
                </motion.h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Professional AI-powered job interview simulations tailored to your experience.
                </p>
            </header>

            {isConfiguring ? (
                <motion.section 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-card/30 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-8 md:p-12 space-y-12 shadow-2xl"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <label className="text-sm font-black uppercase tracking-widest text-muted-foreground/80">Target Role</label>
                            <input 
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                placeholder="e.g., Senior Frontend Engineer"
                                className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-4 font-bold focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-4">
                            <label className="text-sm font-black uppercase tracking-widest text-muted-foreground/80">Company</label>
                            <input 
                                value={company}
                                onChange={(e) => setCompany(e.target.value)}
                                placeholder="e.g., Google, Tesla, Startup"
                                className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-4 font-bold focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-black uppercase tracking-widest text-muted-foreground/80">Resume / CV</label>
                            <div className="flex bg-background/50 rounded-xl p-1 border border-border/30">
                                <button 
                                    onClick={() => setResumeSource('text')}
                                    className={cn("px-4 py-1.5 rounded-lg text-xs font-black uppercase transition-all", resumeSource === 'text' ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground")}
                                >Text</button>
                                <button 
                                    onClick={() => setResumeSource('upload')}
                                    className={cn("px-4 py-1.5 rounded-lg text-xs font-black uppercase transition-all", resumeSource === 'upload' ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground")}
                                >Upload</button>
                            </div>
                        </div>
                        {resumeSource === 'text' ? (
                            <textarea 
                                value={resumeText}
                                onChange={(e) => setResumeText(e.target.value)}
                                placeholder="Paste your resume content here..."
                                className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-6 min-h-[160px] font-medium resize-none focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                            />
                        ) : (
                            <div className="border-2 border-dashed border-border/30 rounded-2xl p-12 text-center space-y-4 cursor-pointer hover:border-primary/50 transition-all bg-background/20 group">
                                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                                    <Upload className="text-primary w-8 h-8" />
                                </div>
                                <p className="text-muted-foreground font-bold">Drop your PDF/Docx here or click to browse</p>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <label className="text-sm font-black uppercase tracking-widest text-muted-foreground/80">Interview Type</label>
                            <select 
                                value={scenario}
                                onChange={(e) => setScenario(e.target.value)}
                                className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-4 font-bold appearance-none outline-none focus:ring-2 focus:ring-primary/50"
                            >
                                <option value="full">Full Simulation</option>
                                <option value="technical">Technical Focus</option>
                                <option value="behavioral">Behavioral Focus</option>
                            </select>
                        </div>
                        <div className="space-y-4">
                            <label className="text-sm font-black uppercase tracking-widest text-muted-foreground/80">Language</label>
                            <select 
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-4 font-bold appearance-none outline-none focus:ring-2 focus:ring-primary/50"
                            >
                                {languages.map(l => (
                                    <option key={l.code} value={l.code}>{l.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button 
                        onClick={startSession}
                        className="w-full bg-primary hover:bg-primary/90 text-white p-6 rounded-2xl font-black text-xl flex items-center justify-center gap-4 shadow-xl shadow-primary/20 active:scale-[0.98] transition-all group"
                    >
                        <Mic className="w-6 h-6 animate-pulse" />
                        Start Interview
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                    </button>
                </motion.section>
            ) : (
                <section className="flex flex-col items-center justify-center py-10 space-y-12">
                    <motion.div 
                        animate={{ scale: status === 'listening' ? [1, 1.05, 1] : 1 }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className={cn(
                            "w-48 h-48 rounded-full flex items-center justify-center relative",
                            status === 'listening' ? "bg-red-500 shadow-[0_0_50px_rgba(239,68,68,0.4)]" : "bg-primary shadow-[0_0_50px_rgba(139,92,246,0.4)]"
                        )}
                    >
                        <Mic className="w-20 h-20 text-white" />
                    </motion.div>

                    <div className="w-full bg-card/40 backdrop-blur-3xl border border-white/5 rounded-4xl p-10 space-y-8 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                            <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Session with Sutra</span>
                            <button onClick={stopSession} className="p-2 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-all text-red-500">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="min-h-[200px] flex flex-col justify-center space-y-8">
                             {aiResponse && (
                                <div className="space-y-2 text-right">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-green-500/60 block">Sutra (Interviewer)</span>
                                    <p className="text-2xl font-black text-foreground">{aiResponse}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}
