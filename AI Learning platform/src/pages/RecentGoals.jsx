import React from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle2, Clock, ChevronRight, Sparkles, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function RecentGoals() {
    const navigate = useNavigate();

    const goals = [
        { id: 1, title: 'Master React Query', progress: 75, deadline: '2 days left', status: 'in-progress', category: 'Dev' },
        { id: 2, title: 'Learn Advanced HSL Styles', progress: 100, deadline: 'Completed', status: 'completed', category: 'Design' },
        { id: 3, title: 'IELTS Speaking Prep', progress: 40, deadline: '1 week left', status: 'in-progress', category: 'Language' }
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-20">
            <header className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left space-y-2">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white flex items-center gap-4 justify-center md:justify-start">
                        My Learning Goals
                    </h1>
                    <p className="text-muted-foreground text-lg font-medium">Tracking your path to specialized mastery.</p>
                </div>
                <button className="px-8 py-4 bg-primary rounded-2xl text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
                    <Sparkles className="w-5 h-5" />
                    New Goal
                </button>
            </header>

            <div className="grid grid-cols-1 gap-6">
                {goals.map((goal, idx) => (
                    <motion.div
                        key={goal.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-card/20 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center gap-8 hover:bg-card/30 transition-all shadow-xl group"
                    >
                        <div className={cn(
                            "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-lg group-hover:rotate-6 transition-transform",
                            goal.status === 'completed' ? "bg-green-500/20 text-green-400" : "bg-primary/20 text-primary"
                        )}>
                            {goal.status === 'completed' ? <CheckCircle2 className="w-8 h-8" /> : <Target className="w-8 h-8" />}
                        </div>

                        <div className="flex-1 space-y-4 w-full text-center md:text-left">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3 justify-center md:justify-start">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground bg-white/5 px-3 py-1 rounded-full border border-white/5">{goal.category}</span>
                                        <h3 className="text-2xl font-black text-white">{goal.title}</h3>
                                    </div>
                                    <p className="text-sm font-black text-muted-foreground/60 flex items-center justify-center md:justify-start gap-2">
                                        <Clock className="w-4 h-4" />
                                        {goal.deadline}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className="text-4xl font-black text-white">{goal.progress}%</span>
                                </div>
                            </div>
                            
                            <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${goal.progress}%` }}
                                    transition={{ duration: 1, delay: 0.5 }}
                                    className={cn(
                                        "h-full rounded-full relative",
                                        goal.status === 'completed' ? "bg-green-500" : "bg-primary shadow-[0_0_20px_rgba(139,92,246,0.5)]"
                                    )}
                                >
                                    <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                                </motion.div>
                            </div>
                        </div>

                        <button className="p-4 bg-white/5 rounded-2xl text-muted-foreground hover:bg-primary/20 hover:text-primary transition-all">
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </motion.div>
                ))}
            </div>

            <section className="bg-primary/10 border border-primary/20 rounded-[3rem] p-12 text-center space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -mt-[300px]" />
                <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-center gap-3 text-primary">
                        <TrendingUp className="w-8 h-8" />
                        <span className="text-xl font-black uppercase tracking-[0.2em]">Weekly Insight</span>
                    </div>
                    <h2 className="text-3xl font-black text-white">You're making incredible progress</h2>
                    <p className="text-muted-foreground max-w-xl mx-auto text-lg font-medium leading-relaxed">
                        You've completed 15% more goals this week compared to last. Keep it up, Sutra is learning with you!
                    </p>
                </div>
            </section>
        </div>
    );
}
