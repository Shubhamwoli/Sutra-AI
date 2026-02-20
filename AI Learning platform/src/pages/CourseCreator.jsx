import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Wand2, ArrowRight, Loader2, Sparkles, BookOpen, Clock, Target } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import { toast } from 'sonner';

export default function CourseCreator() {
    const [topic, setTopic] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [courseData, setCourseData] = useState(null);

    const handleCreateCourse = async () => {
        if (!topic) return;
        setIsLoading(true);
        try {
            const prompt = `Create a 5-module course outline for learning ${topic}. Return as JSON with title, modules (title, desc), and estimated time.`;
            const response = await generateContent(prompt);
            const data = JSON.parse(response.replace(/```json/g, '').replace(/```/g, ''));
            setCourseData(data);
            toast.success("Professional course generated!");
        } catch (error) {
            toast.error("Failed to generate course outline.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-12 pb-20">
            <header className="text-center space-y-6 py-8">
                <div className="inline-flex p-4 rounded-3xl bg-primary/10 border border-primary/20 text-primary mb-2 shadow-2xl">
                    <GraduationCap className="w-10 h-10" />
                </div>
                <h1 className="text-5xl md:text-6xl font-black tracking-tight text-white">AI Course Creator</h1>
                <p className="text-muted-foreground text-xl max-w-2xl mx-auto font-medium">
                    Instantly transform any topic into a structured, mastery-focused learning path.
                </p>

                <div className="max-w-2xl mx-auto relative group mt-12">
                   <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity" />
                    <input 
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="What do you want to learn? (e.g., Quantum Physics, Web Design, Cooking...)"
                        className="w-full bg-card/30 backdrop-blur-3xl border border-white/10 rounded-3xl py-7 px-8 text-xl font-bold focus:ring-4 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50 relative z-10"
                    />
                    <button 
                        onClick={handleCreateCourse}
                        disabled={isLoading}
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary/90 text-white p-4 rounded-2xl shadow-xl transition-all active:scale-95 z-20 group"
                    >
                        {isLoading ? <Loader2 className="w-8 h-8 animate-spin" /> : <Wand2 className="w-8 h-8 group-hover:rotate-12 transition-transform" />}
                    </button>
                </div>
            </header>

            <AnimatePresence>
                {courseData && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-8"
                    >
                        <div className="text-center space-y-2">
                             <h2 className="text-3xl font-black text-white">{courseData.title}</h2>
                             <div className="flex items-center justify-center gap-6 text-muted-foreground font-black text-xs uppercase tracking-widest">
                                <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl"><Clock className="w-4 h-4" /> {courseData.estimated_time || '10 Hours'}</span>
                                <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl"><Target className="w-4 h-4" /> Foundational Mastery</span>
                             </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            {courseData.modules.map((module, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-card/20 backdrop-blur-2xl border border-white/5 rounded-4xl p-8 flex items-start gap-8 hover:bg-card/30 transition-all shadow-xl group"
                                >
                                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0 font-black text-2xl text-primary group-hover:scale-110 transition-transform">
                                        {idx + 1}
                                    </div>
                                    <div className="flex-1 space-y-2">
                                        <h3 className="text-2xl font-black text-white">{module.title}</h3>
                                        <p className="text-muted-foreground text-lg leading-relaxed font-medium">{module.desc}</p>
                                    </div>
                                    <button className="p-3 bg-white/5 rounded-xl text-muted-foreground hover:bg-primary/20 hover:text-primary transition-all self-center">
                                        <ArrowRight className="w-6 h-6" />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
