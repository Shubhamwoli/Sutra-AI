import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
    Search, 
    MessageSquare, 
    Code, 
    FileText, 
    GraduationCap, 
    MoreHorizontal,
    Sparkles,
    Mic,
    BookOpen,
    Languages,
    Presentation as PresentationIcon,
    Zap,
    BarChart,
    UserCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function ExploreTools() {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');

    const tools = [
        {
            title: 'Talk with Sutra',
            description: 'Voice-First AI Conversations for Interview & English Prep.',
            icon: Mic,
            path: '/talk-with-sutra',
            category: 'Audio',
            color: 'violet'
        },
        {
            title: 'SutraFlix',
            description: 'Magical AI Video Learning Experience.',
            icon: Zap,
            path: '/sutraflix',
            category: 'Video',
            color: 'rose'
        },
        {
            title: 'Quiz Generator',
            description: 'Test your knowledge with AI-powered quizzes.',
            icon: FileText,
            path: '/quiz',
            category: 'Assessment',
            color: 'blue'
        },
        {
            title: 'Concept Visualizer',
            description: 'Turn complex ideas into beautiful diagrams.',
            icon: BarChart,
            path: '/visualizer',
            category: 'Visual',
            color: 'cyan'
        },
        {
            title: 'Presentation Maker',
            description: 'Create professional slides from simple prompts.',
            icon: PresentationIcon,
            path: '/presentation',
            category: 'Visual',
            color: 'orange'
        },
        {
             title: 'Code Explainer',
             description: 'Understand any code snippet instantly.',
             icon: Code,
             path: '/code-explainer',
             category: 'Programming',
             color: 'indigo'
        }
    ];

    const filteredTools = tools.filter(tool => 
        tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto space-y-12 pb-20 px-6">
            <header className="text-center space-y-6 py-12">
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest mb-4"
                >
                    <Sparkles className="w-3.5 h-3.5" />
                    Premium Toolsuite
                </motion.div>
                <h1 className="text-5xl md:text-7xl font-black tracking-tight text-foreground">Explore AI Tools</h1>
                <p className="text-muted-foreground text-xl max-w-2xl mx-auto font-medium">
                    Unlock the full potential of AI with our specialized learning and productivity tools.
                </p>

                <div className="relative max-w-xl mx-auto mt-12 group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search for a tool..."
                        className="w-full bg-card/30 backdrop-blur-2xl border border-white/10 rounded-3xl py-6 pl-16 pr-6 text-lg font-bold focus:ring-4 focus:ring-primary/20 outline-none transition-all shadow-xl"
                    />
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredTools.map((tool, idx) => (
                    <motion.div
                        key={tool.path}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        whileHover={{ y: -10, scale: 1.02 }}
                        onClick={() => navigate(tool.path)}
                        className="group relative bg-card/20 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-10 cursor-pointer overflow-hidden hover:bg-card/40 transition-all shadow-2xl"
                    >
                        <div className={cn(
                            "absolute -top-12 -right-12 w-48 h-48 blur-3xl rounded-full opacity-10 group-hover:opacity-20 transition-opacity",
                            `bg-${tool.color}-500`
                        )} />
                        
                        <div className="relative space-y-8">
                            <div className={cn(
                                "w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-12",
                                `bg-${tool.color}-500/20 text-${tool.color}-400`
                            )}>
                                <tool.icon className="w-8 h-8" />
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className={cn(
                                        "text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full",
                                        `bg-${tool.color}-500/10 text-${tool.color}-400`
                                    )}>
                                        {tool.category}
                                    </span>
                                </div>
                                <h3 className="text-3xl font-black text-foreground">{tool.title}</h3>
                                <p className="text-muted-foreground text-lg leading-relaxed font-medium">
                                    {tool.description}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 text-primary font-black text-sm pt-4 group-hover:translate-x-3 transition-transform">
                                Launch Tool
                                <Sparkles className="w-4 h-4 ml-2" />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
