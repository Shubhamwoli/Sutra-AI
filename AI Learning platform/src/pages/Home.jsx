import React, {useState, useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen,
    Brain,
    MessageSquare,
    Code,
    FileText,
    Layers,
    Languages,
    PenTool,
    Calendar,
    Network,
    UserCheck,
    HelpCircle,
    Target,
    Sparkles,
    Youtube,
    Pin,
    X,
    Trash2,
    ArrowRight,
    Search,
    History,
    TrendingUp,
    Zap
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePinnedToolsStore } from '@/store/usePinnedToolsStore';
import useCollectionStore from '../store/useCollectionStore';
import { useTranslation } from 'react-i18next';

const StatCard = ({ title, value, subValue, className, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className={`glass-card inner-glow p-6 rounded-4xl flex flex-col justify-between group overflow-hidden relative ${className}`}
    >
        <div className="flex items-center gap-3 relative z-10">
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</span>
        </div>
        <div className="relative z-10 mt-4">
            <h3 className="text-4xl font-black text-foreground text-prestige">{value}</h3>
            {subValue && <p className="text-xs text-muted-foreground mt-1 font-medium">{subValue}</p>}
        </div>
    </motion.div>
);

export default function Home() {
    const [topic, setTopic] = useState('');
    const [inputType, setInputType] = useState('topic'); 
    const navigate = useNavigate();
    const { collection, removeFromCollection } = useCollectionStore();
    const { theme } = useStore();
    const { t } = useTranslation();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const handleSearch = () => {
        if (!topic.trim()) return;
        if (inputType === 'youtube') {
            navigate('/youtube-summary', { state: { videoUrl: topic } });
        } else {
            navigate('/presentation', { state: { topic } });
            setTopic('');
        }
    };

    const handleResume = (item) => {
        const routeMap = {
            'presentation': '/presentation',
            'youtube-summary': '/youtube-summary',
            'quiz': '/quiz',
            'flashcards': '/flashcards',
            'summarizer': '/summarizer',
            'code-explainer': '/code-explainer'
        };

        const path = routeMap[item.type] || '/presentation';
        
        // Pass essential data based on type
        const state = { 
            topic: item.topic,
            id: item.id
        };

        if (item.type === 'presentation') {
            state.existingSlides = item.slides;
        } else if (item.type === 'youtube-summary') {
            state.videoUrl = item.videoUrl;
        }

        navigate(path, { state });
    };

    return (
        <div className="relative min-h-screen bg-aura animate-aura">
            <div className="max-w-7xl mx-auto px-6 py-10 space-y-16">
                
                <motion.section 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-8 py-10 relative"
                >
                    <div className="space-y-4">
                        <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-widest uppercase mb-4"
                        >
                            <Zap className="w-3 h-3 fill-current" />
                            {t('next_gen_learning')}
                        </motion.div>
                        <h1 className="text-4xl md:text-5xl font-black text-foreground text-prestige tracking-tighter">
                            {t('SUTRA AI')} <br />{t('your_personal')} <span className="text-transparent bg-clip-text bg-linear-to-r from-primary via-fuchsia-500 to-primary animate-gradient">{t('learning_assistant')}</span>
                        </h1>
                    </div>

                    <div className="max-w-3xl mx-auto relative group">
                        <div className="absolute -inset-1 bg-linear-to-r from-primary via-fuchsia-500 to-primary rounded-full opacity-10 group-hover:opacity-20 blur transition-all duration-1000 group-hover:duration-200" />
                        <div className="relative glass-card inner-glow rounded-full p-2 flex items-center shadow-2xl">
                            <div className="flex items-center gap-2 pl-4">
                                <button 
                                    onClick={() => setInputType('topic')}
                                    className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${inputType === 'topic' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    {t('topic')}
                                </button>
                                <button 
                                    onClick={() => setInputType('youtube')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${inputType === 'youtube' ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    <Youtube className="w-4 h-4" />
                                    {t('youtube')}
                                </button>
                            </div>
                            
                            <input
                                type="text"
                                placeholder={inputType === 'youtube' ? t('search_youtube_placeholder') : t('search_topic_placeholder')}
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                className="flex-1 bg-transparent border-none focus:outline-none px-6 text-lg font-medium placeholder:text-muted-foreground/30 text-foreground"
                            />
                            
                            <button
                                onClick={handleSearch}
                                className="px-8 py-3 rounded-full bg-primary text-white font-bold shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all text-sm flex items-center gap-2"
                            >
                                {inputType === 'youtube' ? <Sparkles className="w-4 h-4" /> : <Search className="w-4 h-4" />}
                                {t('begin_journey')}
                            </button>
                        </div>
                    </div>
                </motion.section>

                <section className="space-y-8">
                    <div className="flex items-end justify-between">
                        <div className="space-y-2">
                            <h2 className="text-4xl font-black text-foreground text-prestige tracking-tight flex items-center gap-3">
                                <Layers className="w-8 h-8 text-primary" />
                                {t('knowledge_library')}
                            </h2>
                            <p className="text-muted-foreground font-medium">{t('knowledge_library_desc')}</p>
                        </div>
                        <button className="px-5 py-2 rounded-xl border border-secondary hover:bg-muted text-sm font-bold transition-all">
                            {t('manage_all')}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {collection.length === 0 ? (
                            <div className="col-span-full py-20 text-center glass-card rounded-4xl border-dashed border-2 flex flex-col items-center gap-4">
                                <div className="p-4 rounded-full bg-muted/50 text-muted-foreground">
                                    <BookOpen className="w-12 h-12" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-lg text-foreground">{t('library_silent')}</h4>
                                    <p className="text-sm text-muted-foreground max-w-sm">{t('library_silent_desc')}</p>
                                </div>
                            </div>
                        ) : (
                            collection.map((item, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    whileHover={{ y: -8 }}
                                    className="group relative glass-card p-6 rounded-4xl flex flex-col h-[300px] shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden"
                                >
                                    <div className="flex-1 relative z-10">
                                        <span className="text-[10px] font-black uppercase text-primary tracking-[0.2em] mb-4 block">{item.type || 'Course'}</span>
                                        <h3 className="text-2xl font-black text-foreground line-clamp-3 leading-[1.1] mb-4 group-hover:text-primary transition-colors">
                                            {item.topic}
                                        </h3>
                                    </div>
                                    <div className="mt-auto space-y-4 relative z-10">
                                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${item.progress}%` }}
                                                className="h-full bg-primary"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="text-xs font-bold text-muted-foreground">
                                                {item.progress}% {t('complete')}
                                            </div>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => handleResume(item)}
                                                    className="px-4 py-2 rounded-xl bg-foreground text-background text-xs font-black hover:scale-105 active:scale-95 transition-all"
                                                >
                                                    {t('resume')}
                                                </button>
                                                <button 
                                                     onClick={() => removeFromCollection(item.id)}
                                                     className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
