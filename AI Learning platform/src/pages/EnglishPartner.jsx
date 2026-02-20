import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Mic, 
    X,
    Loader2,
    Volume2,
    VolumeX,
    ChevronDown,
    Languages,
    Play,
    ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateContent } from '@/lib/gemini';
import { toast } from 'sonner';

export default function EnglishPartner() {
    const [isActive, setIsActive] = React.useState(false);
    const [isConfiguring, setIsConfiguring] = React.useState(true);
    const [status, setStatus] = React.useState('idle'); 
    const [transcript, setTranscript] = React.useState('');
    const [aiResponse, setAiResponse] = React.useState('');
    const [isMuted, setIsMuted] = React.useState(false);
    
    const [goal, setGoal] = React.useState('');
    const [focus, setFocus] = React.useState('');
    const [level, setLevel] = React.useState('Beginner');
    const [language, setLanguage] = React.useState('en-GB');

    const recognitionRef = React.useRef(null);
    const synthRef = React.useRef(window.speechSynthesis);

    React.useEffect(() => {
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;

            recognitionRef.current.onresult = (event) => {
                const text = event.results[0][0].transcript;
                setTranscript(text);
                processUserInput(text);
            };

            recognitionRef.current.onend = () => {
                if (status === 'listening') setStatus('thinking');
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                toast.error('Could not hear you properly. Please try again.');
                setStatus('idle');
            };
        }
        return () => {
            if (recognitionRef.current) recognitionRef.current.stop();
            if (synthRef.current) synthRef.current.cancel();
        };
    }, [status]);

    const languages = [
        { code: 'en-GB', name: 'English (UK)' },
        { code: 'en-US', name: 'English (US)' },
        { code: 'hi-IN', name: 'Hindi' },
        { code: 'ne-NP', name: 'Nepali' }
    ];

    const startSession = () => {
        if (!goal || !focus) {
            toast.error("Please fill in the required fields to start the practice.");
            return;
        }
        setIsConfiguring(false);
        setIsActive(true);
        setStatus('idle');
        
        const initialPrompt = `Hello! I see you want to practice English for ${goal}, focusing on ${focus}. Your current level is ${level}. Let's get started! How are you feeling today?`;
        speakResponse(initialPrompt);
        setAiResponse(initialPrompt);
    };

    const startListening = () => {
        if (!recognitionRef.current) {
            toast.error('Voice recognition is not supported in this browser.');
            return;
        }
        if (status === 'speaking') synthRef.current.cancel();
        
        setAiResponse('');
        setTranscript('');
        setStatus('listening');
        recognitionRef.current.start();
    };

    const processUserInput = async (text) => {
        setStatus('thinking');
        try {
            const prompt = `You are "Sutra", an expert English language partner. 
            Context: The user is a ${level} level learner practicing for "${goal}", focusing on "${focus}".
            The user just said: "${text}". 
            Respond as a supportive partner. Keep it concise (2-3 sentences). 
            Correct any obvious grammar mistakes gently if relevant to the focus area.`;
            
            const response = await generateContent(prompt);
            setAiResponse(response);
            speakResponse(response);
        } catch (error) {
            console.error('AI response error:', error);
            setStatus('idle');
            toast.error('Sutra is taking a break. Please try again later.');
        }
    };

    const speakResponse = (text) => {
        if (isMuted) {
            setStatus('idle');
            return;
        }

        setStatus('speaking');
        const utterance = new SpeechSynthesisUtterance(text);
        
        const voices = synthRef.current.getVoices();
        const femaleVoice = voices.find(v => 
            v.name.includes('Female') || 
            v.name.includes('Google UK English Female') || 
            v.name.includes('Microsoft Zira') ||
            v.name.includes('Samantha') ||
            v.name.toLowerCase().includes('female')
        );

        if (femaleVoice) utterance.voice = femaleVoice;
        utterance.rate = 0.9;
        utterance.pitch = 1.1;

        utterance.onend = () => setStatus('idle');
        synthRef.current.speak(utterance);
    };

    const stopSession = () => {
        setIsActive(false);
        setIsConfiguring(true);
        setStatus('idle');
        if (recognitionRef.current) recognitionRef.current.stop();
        if (synthRef.current) synthRef.current.cancel();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-10 pb-20">
            <div className="text-center space-y-4">
                <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-black tracking-tight"
                >
                    English Partner
                </motion.h1>
                <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="text-muted-foreground text-lg max-w-2xl mx-auto"
                >
                    Targeted English conversation practice with a supportive partner focused on your specific needs.
                </motion.p>
            </div>

            {isConfiguring ? (
                <motion.section 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-card/30 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-8 md:p-12 space-y-8 shadow-2xl relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-3xl rounded-full -mr-32 -mt-32" />
                    
                    <div className="space-y-4">
                        <label className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground/80">
                            Select Language
                        </label>
                        <div className="relative group">
                            <select 
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-4 appearance-none focus:ring-2 focus:ring-primary/50 outline-none transition-all font-bold pr-12 group-hover:border-primary/30"
                            >
                                {languages.map(l => (
                                    <option key={l.code} value={l.code}>{l.name}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none group-hover:text-primary transition-colors" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground/80">
                            <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 2 }}>* *</motion.span>
                            Practice Goal
                        </label>
                        <textarea 
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            placeholder="e.g., Prepare for IELTS speaking test, Improve business presentation skills, Practice casual conversation for networking events, etc."
                            className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-6 min-h-[140px] focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-muted-foreground/30 font-medium resize-none hover:border-primary/30"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground/80">
                                <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 2 }}>* *</motion.span>
                                Focus Area
                            </label>
                            <input 
                                type="text"
                                value={focus}
                                onChange={(e) => setFocus(e.target.value)}
                                placeholder="e.g., Grammar, Pronunciation"
                                className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-4 focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-muted-foreground/30 font-bold hover:border-primary/30"
                            />
                        </div>
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground/80">
                                Proficiency Level
                            </label>
                            <div className="relative group">
                                <select 
                                    value={level}
                                    onChange={(e) => setLevel(e.target.value)}
                                    className="w-full bg-background/50 border-2 border-border/30 rounded-2xl p-4 appearance-none focus:ring-2 focus:ring-primary/50 outline-none transition-all font-bold pr-12 group-hover:border-primary/30"
                                >
                                    <option>Beginner</option>
                                    <option>Intermediate</option>
                                    <option>Advanced</option>
                                    <option>Native-like</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none group-hover:text-primary transition-colors" />
                            </div>
                        </div>
                    </div>

                    <div className="pt-6">
                        <button 
                            onClick={startSession}
                            className="w-full bg-primary hover:bg-primary/90 text-white p-6 rounded-2xl font-black text-xl flex items-center justify-center gap-4 shadow-[0_10px_30px_rgba(139,92,246,0.3)] active:scale-[0.98] transition-all group"
                        >
                            <Mic className="w-6 h-6 animate-pulse" />
                            Start Conversation
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                        </button>
                    </div>
                </motion.section>
            ) : (
                <section className="flex flex-col items-center justify-center py-10 space-y-12">
                     <div className="relative group cursor-pointer" onClick={status === 'idle' || status === 'speaking' ? startListening : null}>
                        <AnimatePresence>
                            {status === 'listening' && (
                                <>
                                    <motion.div 
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: [0.8, 2], opacity: [0.5, 0] }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                                        className="absolute inset-x-0 inset-y-0 -inset-10 bg-primary/30 rounded-full"
                                    />
                                    <motion.div 
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: [0.8, 2.5], opacity: [0.3, 0] }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 1.5, delay: 0.5, repeat: Infinity, ease: "easeOut" }}
                                        className="absolute inset-x-0 inset-y-0 -inset-20 bg-primary/20 rounded-full"
                                    />
                                </>
                            )}
                            {status === 'speaking' && (
                                <motion.div 
                                    animate={{ scale: [1, 1.1, 1] }}
                                    transition={{ duration: 0.5, repeat: Infinity }}
                                    className="absolute inset-x-0 inset-y-0 -inset-8 bg-green-500/20 rounded-full blur-xl"
                                />
                            )}
                        </AnimatePresence>
                        
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={cn(
                                "relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500 z-10 shadow-2xl",
                                status === 'listening' ? "bg-red-500 shadow-red-500/40" : 
                                status === 'thinking' ? "bg-amber-500 shadow-amber-500/40" :
                                status === 'speaking' ? "bg-green-500 shadow-green-500/40" :
                                "bg-primary shadow-primary/40"
                            )}
                        >
                            <div className="absolute inset-0 bg-linear-to-br from-white/20 to-transparent" />
                            {status === 'thinking' ? (
                                <Loader2 className="w-16 h-16 text-white animate-spin" />
                            ) : (
                                <Mic className={cn("w-16 h-16 text-white", status === 'listening' && "animate-pulse")} />
                            )}
                        </motion.button>
                    </div>

                    <p className="text-muted-foreground font-black uppercase tracking-[0.2em] text-sm animate-pulse">
                        {status === 'listening' ? 'Listening to you...' : 
                         status === 'thinking' ? 'Sutra is processing...' :
                         status === 'speaking' ? 'Sutra is speaking' :
                         'Tap to speak'}
                    </p>

                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full bg-card/40 backdrop-blur-3xl border border-white/5 rounded-4xl p-10 space-y-8 shadow-2xl relative"
                    >
                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Active Session</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <button 
                                    onClick={() => setIsMuted(!isMuted)}
                                    className="p-2 hover:bg-white/5 rounded-full transition-colors"
                                >
                                    {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-primary" />}
                                </button>
                                <button 
                                    onClick={stopSession}
                                    className="p-3 bg-red-500/10 hover:bg-red-500/20 rounded-2xl transition-all text-red-500"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="space-y-8 min-h-[200px] flex flex-col justify-center">
                            {transcript && (
                                <div className="space-y-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Your Voice</span>
                                    <p className="text-xl font-medium italic text-foreground/80 leading-relaxed">
                                        "{transcript}"
                                    </p>
                                </div>
                            )}

                            {aiResponse && (
                                <div className="space-y-2 text-right">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-green-500/60 text-right block">Sutra's Response</span>
                                    <p className="text-2xl font-black text-foreground leading-tight flex justify-end">
                                        <span className="max-w-[90%]">{aiResponse}</span>
                                    </p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </section>
            )}
        </div>
    );
}
