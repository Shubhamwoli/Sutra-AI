import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
    Briefcase, 
    Languages, 
    MessageCircle,
    ChevronRight,
    Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TalkWithSutra() {
    const navigate = useNavigate();

    const practiceModes = [
        {
            id: 'english',
            title: 'English Partner',
            description: 'Targeted English conversation practice with a supportive partner focused on your specific needs.',
            icon: Languages,
            examples: ['"Prepare for IELTS speaking..."', '"Practice daily conversation..."'],
            color: 'blue',
            onClick: () => navigate('/english-partner')
        },
        {
            id: 'interview',
            title: 'Interview Practice',
            description: 'Professional job interview simulation with real-time feedback based on your resume and job description.',
            icon: Briefcase,
            examples: ['"Tell me about yourself..."', '"What are your strengths?..."'],
            color: 'violet',
            onClick: () => navigate('/interview-practice')
        }
    ];

    return (
        <div className="max-w-5xl mx-auto space-y-12 pb-20">
            <header className="text-center space-y-4">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest mb-4"
                >
                    <Sparkles className="w-3 h-3" />
                    AI Audio Learning
                </motion.div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tight text-foreground">Talk with Sutra</h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Master your speaking skills through immersive, real-time voice conversations with your personal AI tutor.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16">
                {practiceModes.map((mode) => (
                    <motion.div
                        key={mode.id}
                        whileHover={{ y: -8, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={mode.onClick}
                        className={cn(
                            "group relative bg-card/40 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-10 cursor-pointer transition-all hover:bg-card/60 overflow-hidden shadow-2xl",
                            "hover:border-primary/30"
                        )}
                    >
                        <div className={cn(
                            "absolute -top-12 -right-12 w-48 h-48 blur-3xl rounded-full opacity-10 group-hover:opacity-20 transition-opacity",
                            mode.color === 'blue' ? "bg-blue-500" : "bg-violet-500"
                        )} />
                        
                        <div className="relative space-y-6">
                            <div className={cn(
                                "w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg",
                                mode.color === 'blue' ? "bg-blue-500/20 text-blue-400" : "bg-violet-500/20 text-violet-400"
                            )}>
                                <mode.icon className="w-8 h-8" />
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-2xl font-black text-foreground">{mode.title}</h3>
                                <p className="text-muted-foreground text-base leading-relaxed">{mode.description}</p>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-4">
                                {mode.examples.map((ex, i) => (
                                    <span key={i} className="text-xs font-bold text-muted-foreground/50 bg-muted/30 px-4 py-2 rounded-xl italic">
                                        {ex}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center gap-2 text-primary font-black text-sm pt-4 group-hover:translate-x-2 transition-transform">
                                Start Session
                                <ChevronRight className="w-4 h-4" />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <section className="bg-primary/5 border border-primary/10 rounded-4xl p-12 text-center space-y-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-br from-primary/10 to-transparent opacity-50" />
                <div className="relative">
                    <h2 className="text-2xl font-black text-foreground">Experience Natural Conversations</h2>
                    <p className="text-muted-foreground max-w-xl mx-auto">
                        Sutra listens, understands, and responds in a high-quality human-like voice, helping you build confidence in any scenario.
                    </p>
                </div>
            </section>
        </div>
    );
}
