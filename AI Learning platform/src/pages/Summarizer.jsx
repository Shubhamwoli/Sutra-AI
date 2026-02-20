import React, { useState } from 'react';
import { FileText, ArrowRight, Loader2, Sparkles, Copy, Check, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateContent } from '@/lib/gemini';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { validateInputLength } from '@/lib/apiHelpers';
import Mermaid from '@/components/Mermaid';

export default function Summarizer() {
    const [text, setText] = useState('');
    const [summary, setSummary] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState(null);

    const handleSummarize = async () => {
        if (!text.trim() || isLoading) return;

        const validation = validateInputLength(text, 10, 50000);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        setIsLoading(true);
        setSummary('');
        setError(null);

        try {
            const prompt = `Summarize the following text. 
      Make it concise but capture all key points. 
      
      REQUIREMENTS:
      1. Use bullet points for key takeaways.
      2. If technical, use LaTeX ($...$) for formulas.
      3. CRITICAL: Include a 'Mermaid.js' diagram (starting with \`\`\`mermaid) to visually summarize the relationship between concepts or the flow of the process.
      
      Text:
      ${text}`;

            const response = await generateContent(prompt);
            
            if (!response) {
                throw new Error('No summary generated. Please try again.');
            }
            
            setSummary(response);
            toast.success('Summary generated!');
        } catch (error) {
            console.error('Summarizer error:', error);
            const errorMsg = error.message || "Error generating summary. Please check your API key.";
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(summary);
        setCopied(true);
        toast.success("Copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 h-[calc(100vh-8rem)] flex flex-col">
            <div className="mb-2">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-linear-to-r from-yellow-400 to-violet-400">AI Summarizer</h1>
                    <p className="text-muted-foreground">Condense long articles, notes, or papers into concise summaries.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="flex flex-col space-y-4 h-full"
                >
                    <div className="flex-1 relative group h-full">
                        <div className="absolute -inset-0.5 bg-linear-to-br from-yellow-500 to-violet-500 rounded-2xl opacity-10 group-hover:opacity-20 transition duration-500 blur"></div>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Paste your text here..."
                            className="w-full h-full rounded-2xl p-6 resize-none focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all text-lg placeholder:text-muted-foreground/50 relative z-10 bg-card border border-border shadow-sm text-foreground"
                        />
                        <div className="absolute bottom-6 right-6 z-20">
                            <button
                                onClick={handleSummarize}
                                disabled={!text.trim() || isLoading}
                                className="bg-linear-to-r from-yellow-500 to-violet-500 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-violet-500/25 hover:scale-105 active:scale-95"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" /> Summarizing...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-5 h-5" /> Summarize
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-center gap-2 text-red-500">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}
                </motion.div>
                <motion.div
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="rounded-2xl p-8 overflow-y-auto shadow-2xl relative group h-full border border-border bg-card"
                >
                    {summary ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="h-full"
                        >
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                <button
                                    onClick={copyToClipboard}
                                    className="p-2 hover:bg-white/10 rounded-lg transition-colors border border-transparent hover:border-white/10"
                                    title="Copy to clipboard"
                                >
                                    {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5 text-muted-foreground" />}
                                </button>
                            </div>
                            <div className="prose dark:prose-invert max-w-none text-foreground prose-headings:text-primary prose-strong:text-foreground prose-li:marker:text-primary/50">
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
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground/40 space-y-4">
                            <div className="p-6 rounded-full bg-white/5 border border-white/5">
                                <ArrowRight className="w-12 h-12" />
                            </div>
                            <p className="text-lg font-medium">Summary will appear here</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}

