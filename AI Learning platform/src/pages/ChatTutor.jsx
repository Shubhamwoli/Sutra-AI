import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Trash2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { generateContent } from '@/lib/gemini';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { validateInputLength } from '@/lib/apiHelpers';

export default function ChatTutor() {
    const [messages, setMessages] = useState([
        { role: 'model', text: "Hello! I'm your AI Tutor. Ask me anything about any subject, and I'll help you learn!" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const validation = validateInputLength(input, 1, 2000);
        if (!validation.isValid) {
            toast.error(validation.message);
            return;
        }

        const userMessage = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const prompt = `You are an expert AI Tutor. Your goal is to help the user learn. 
      User question: ${input}
      
      Provide a clear, concise, and educational answer. Use formatting (bold, lists, code blocks) to make it easy to read.`;

            const responseText = await generateContent(prompt);

            if (!responseText) {
                throw new Error('No response received. Please try again.');
            }

            setMessages(prev => [...prev, { role: 'model', text: responseText }]);
        } catch (error) {
            console.error("Chat Tutor error:", error);
            const errorMsg = error.message || "Sorry, I encountered an error. Please try again.";
            setMessages(prev => [...prev, { role: 'model', text: errorMsg }]);
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">AI Chat Tutor</h1>
                        <p className="text-xs text-muted-foreground">Always here to help you learn</p>
                    </div>
                </div>
                <button
                    onClick={() => setMessages([])}
                    className="text-sm text-muted-foreground hover:text-red-400 flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                    title="Clear Chat"
                >
                    <Trash2 className="w-4 h-4" /> Clear History
                </button>
            </div>

            <div className="flex-1 overflow-y-auto glass-card rounded-3xl p-6 space-y-6 shadow-2xl mb-6 relative border border-white/5 bg-card/50">
                {messages.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground/30 pointer-events-none">
                        <Bot className="w-24 h-24 mb-4 opacity-20" />
                        <p className="text-lg font-medium">Start a conversation to begin learning.</p>
                    </div>
                )}

                <AnimatePresence initial={false}>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={cn(
                                "flex gap-4 max-w-[85%]",
                                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div className={cn(
                                "w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-lg",
                                msg.role === 'user'
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-white/10 text-foreground"
                            )}>
                                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                            </div>

                            <div className={cn(
                                "p-5 rounded-2xl text-sm leading-relaxed shadow-md backdrop-blur-sm",
                                msg.role === 'user'
                                    ? "bg-primary/10 text-primary border border-primary/20 rounded-tr-none"
                                    : "bg-white/5 border border-white/10 text-foreground rounded-tl-none"
                            )}>
                                {msg.role === 'user' ? (
                                    <p className="whitespace-pre-wrap text-[15px] font-medium">{msg.text}</p>
                                ) : (
                                    <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-black/30 prose-pre:border prose-pre:border-white/10 prose-a:text-violet-400">
                                        <ReactMarkdown
                                            components={{
                                                code({ node, inline, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || '')
                                                    return !inline && match ? (
                                                        <SyntaxHighlighter
                                                            {...props}
                                                            style={vscDarkPlus}
                                                            language={match[1]}
                                                            PreTag="div"
                                                            className="rounded-xl my-4 bg-black/40! p-4! border border-white/10"
                                                        >
                                                            {String(children).replace(/\n$/, '')}
                                                        </SyntaxHighlighter>
                                                    ) : (
                                                        <code {...props} className={cn("bg-white/10 px-1.5 py-0.5 rounded font-mono text-xs text-violet-300", className)}>
                                                            {children}
                                                        </code>
                                                    )
                                                }
                                            }}
                                        >
                                            {msg.text}
                                        </ReactMarkdown>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-4 mr-auto"
                    >
                        <div className="w-10 h-10 rounded-full bg-white/10 text-foreground flex items-center justify-center shrink-0 shadow-lg">
                            <Bot className="w-5 h-5" />
                        </div>
                        <div className="bg-white/5 border border-white/10 text-foreground p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm">Thinking...</span>
                        </div>
                    </motion.div>
                )}
            </div>

            <div className="relative shrink-0">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl pl-6 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-violet-500/50 text-foreground placeholder:text-muted-foreground/50 resize-none min-h-[60px] max-h-[200px] shadow-xl backdrop-blur-sm transition-all"
                    rows={1}
                />
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="absolute right-3 bottom-3 p-2.5 bg-violet-500 text-white rounded-xl hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-violet-500/25"
                >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
            </div>
        </div>
    );
}
