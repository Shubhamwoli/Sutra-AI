import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, CheckCircle2, BookOpen, Target, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function Onboarding() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [selections, setSelections] = useState({
        level: '',
        goal: '',
        interests: []
    });

    const steps = [
        {
            title: "Your Learning Level",
            subtitle: "Where should we start your journey?",
            options: [
                { id: 'beginner', label: 'Beginner', icon: BookOpen, desc: 'New to these concepts' },
                { id: 'intermediate', label: 'Intermediate', icon: GraduationCap, desc: 'Core knowledge established' },
                { id: 'advanced', label: 'Advanced', icon: Target, desc: 'Looking for mastery' }
            ]
        },
        {
            title: "Primary Goal",
            subtitle: "What's your main focus right now?",
            options: [
                { id: 'exam', label: 'Exam Prep', icon: GraduationCap, desc: 'Ace your next big test' },
                { id: 'career', label: 'Career Growth', icon: Target, desc: 'Master job-ready skills' },
                { id: 'curiosity', label: 'Casual Learning', icon: BookOpen, desc: 'Expand your horizons' }
            ]
        }
    ];

    const handleNext = () => {
        if (step < steps.length) {
            setStep(step + 1);
        } else {
            toast.success("Profile setup complete!");
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-aura opacity-30 pointer-events-none" />
            
            <div className="w-full max-w-3xl relative z-10 text-center space-y-12">
                <header className="space-y-4">
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest mb-4"
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        Onboarding Step {step} of {steps.length}
                    </motion.div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-2">
                        {steps[step-1].title}
                    </h1>
                    <p className="text-muted-foreground text-xl font-medium">{steps[step-1].subtitle}</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {steps[step-1].options.map((option) => (
                        <motion.div
                            key={option.id}
                            whileHover={{ y: -8, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleNext()}
                            className="bg-card/20 backdrop-blur-2xl border border-white/5 rounded-4xl p-8 cursor-pointer hover:bg-card/40 transition-all shadow-2xl group"
                        >
                            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                                <option.icon className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="text-2xl font-black text-white mb-2">{option.label}</h3>
                            <p className="text-muted-foreground text-sm font-medium">{option.desc}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="flex items-center justify-center gap-2 pt-12">
                    {steps.map((_, i) => (
                        <div 
                            key={i} 
                            className={cn(
                                "h-2 rounded-full transition-all duration-500",
                                i + 1 === step ? "w-12 bg-primary" : "w-2 bg-white/10"
                            )} 
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
