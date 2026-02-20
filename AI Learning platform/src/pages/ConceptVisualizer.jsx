import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Share2, Download, Sparkles, Send, Loader2, Maximize2 } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import Mermaid from '../components/Mermaid';
import { toast } from 'sonner';

export default function ConceptVisualizer() {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [chartCode, setChartCode] = useState('graph TD\n    A[Start] --> B[Generate Concept]\n    B --> C[Visualize Idea]\n    C --> D[Master Knowledge]');

    const handleVisualize = async () => {
        if (!prompt) return;
        setIsLoading(true);
        try {
            const response = await generateContent(`Generate a Mermaid.js diagram code for: ${prompt}. Only return the code block starting with "graph TD" or similar.`);
            const cleanCode = response.replace(/```mermaid/g, '').replace(/```/g, '').trim();
            setChartCode(cleanCode);
            toast.success("Visualization generated!");
        } catch (error) {
            toast.error("Failed to generate visualization.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-10 pb-20">
            <header className="text-center space-y-4">
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">Concept Visualizer</h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Turn your complex ideas and study notes into beautiful, easy-to-understand diagrams.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <section className="space-y-6">
                    <div className="bg-card/30 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-8 shadow-2xl space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-2">What do you want to visualize?</label>
                            <textarea 
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Describe a process, a system, or a concept (e.g., How photosynthesis works...)"
                                className="w-full bg-background/50 border border-white/10 rounded-2xl p-6 min-h-[200px] text-white font-medium resize-none focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                            />
                        </div>
                        <button 
                            onClick={handleVisualize}
                            disabled={isLoading}
                            className="w-full bg-primary hover:bg-primary/90 text-white p-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl transition-all active:scale-[0.98] group"
                        >
                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                                <>
                                    Visualize Concept
                                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                </>
                            )}
                        </button>
                    </div>
                </section>

                <section className="bg-white/5 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-8 min-h-[400px] flex flex-col shadow-2xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Live Visualization</span>
                        <div className="flex gap-2">
                             <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground">
                                <Download className="w-4 h-4" />
                            </button>
                             <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground">
                                <Maximize2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 flex items-center justify-center bg-white/5 rounded-3xl p-6 relative z-10 overflow-auto">
                        <Mermaid chart={chartCode} />
                    </div>
                </section>
            </div>
        </div>
    );
}
