import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Loader2, Youtube, Clock, FileText, CheckCircle, Share2, Info, Sparkles, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import Mermaid from '@/components/Mermaid';
import { generateContent } from '@/lib/gemini';
import { toast } from 'sonner';
import { useStore } from '@/store/useStore';

export default function YouTubeSummary() {
    const location = useLocation();
    const navigate = useNavigate();
    const { videoUrl } = location.state || {};
    const { theme } = useStore();

    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState(null);
    const [videoTitle, setVideoTitle] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!videoUrl) {
            navigate('/');
            return;
        }
        fetchVideoDetailsAndGenerate();
    }, [videoUrl]);

    const fetchVideoDetailsAndGenerate = async () => {
        try {
            setLoading(true);
            
            let title = "YouTube Video";
            try {
                const response = await fetch(`https://noembed.com/embed?url=${videoUrl}`);
                const data = await response.json();
                if (data.title) title = data.title;
            } catch (e) {
                console.error("Could not fetch video title:", e);
            }
            setVideoTitle(title);

            const prompt = `Analyze this YouTube video topic: "${title}".
            
            Create a comprehensive educational study guide.
            
            REQUIREMENTS:
            1. Extract the main teaching points.
            2. If technical, include formulas in LaTeX ($...$).
            3. CRITICAL: Include a complex 'Mermaid.js' diagram (starting with \`\`\`mermaid) that visually maps the knowledge or processes discussed (e.g., a flowchart or mind map).
            4. Provide a "Deep Dive" section for advanced learners.
            
            Format using Markdown with clear headers.`;

            const content = await generateContent(prompt);
            setSummary(content);
            setLoading(false);

        } catch (err) {
            console.error("Error generating summary:", err);
            setError("Failed to generate summary. Please try again.");
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
                <Loader2 className="w-12 h-12 text-violet-500 animate-spin mb-4" />
                <h2 className={`text-xl font-bold ${theme === 'light' ? 'text-gray-900' : 'text-white'}`}>Analyzing Video Content...</h2>
                <p className="text-muted-foreground mt-2">Extracting insights and generating notes</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-20 bg-background">
            <header className="sticky top-0 z-50 backdrop-blur-xl border-b bg-background/80 border-border">
                <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
                    <button 
                        onClick={() => navigate('/')}
                        className={`p-2 rounded-full transition-colors ${
                            theme === 'light' ? 'text-gray-900 hover:bg-gray-100' : 'text-white hover:bg-white/10'
                        }`}
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className={`font-bold text-lg truncate max-w-md ${
                        theme === 'light' ? 'text-gray-900' : 'text-white'
                    }`}>
                        {videoTitle}
                    </h1>
                    <div className="w-9" /> {/* Spacer */}
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 py-8">
                <div className="mb-8 rounded-2xl overflow-hidden shadow-2xl border border-white/10 aspect-video bg-black">
                    <iframe 
                        width="100%" 
                        height="100%" 
                        src={`https://www.youtube.com/embed/${getYouTubeID(videoUrl)}`} 
                        title="YouTube video player" 
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                    ></iframe>
                </div>

                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-8 rounded-3xl border border-border bg-card shadow-sm"
                >
                    <div className="mb-6">
                        <h2 className={`text-2xl font-bold ${
                            theme === 'light' ? 'text-gray-900' : 'text-white'
                        }`}>AI Study Notes</h2>
                    </div>

                    <div className={`prose max-w-none ${
                        theme === 'light' ? 'prose-gray' : 'prose-invert'
                    }`}>
                        <ReactMarkdown
                            components={{
                                code({ node, inline, className, children, ...props }) {
                                    const match = /language-(\w+)/.exec(className || '');
                                    if (!inline && match && match[1] === 'mermaid') {
                                        return <Mermaid chart={String(children).replace(/\n$/, '')} />;
                                    }
                                    return <code className={className} {...props}>{children}</code>;
                                }
                            }}
                        >
                            {summary}
                        </ReactMarkdown>
                    </div>
                </motion.div>
            </main>
        </div>
    );
}

function getYouTubeID(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}
