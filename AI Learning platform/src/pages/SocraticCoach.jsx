import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Send, Bot, User, Loader2 } from 'lucide-react';
import { generateContent } from '@/lib/gemini';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function SocraticCoach() {
    const [messages, setMessages] = useState([
        { role: 'model', text: "I am your Socratic Coach. I won't give you answers, but I will ask questions to help you find them yourself. What are you trying to solve?" }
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

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const history = messages.map(m => `${m.role === 'user' ? 'Student' : 'Coach'}: ${m.text}`).join('\n');

            const prompt = `You are a Socratic Coach. 
      NEVER give the direct answer. 
      ALWAYS ask a guiding question to help the user figure it out.
      Be patient and encouraging.
      
      Conversation history:
      ${history}
      Student: ${input}
      
      Coach:`;

            const response = await generateContent(prompt);

            if (!response) {
                throw new Error('No response received. Please try again.');
            }

            setMessages(prev => [...prev, { role: 'model', text: response }]);
        } catch (error) {
            console.error("Socratic Coach error:", error);
            const errorMsg = "I need a moment to think. Please try again.";
            setMessages(prev => [...prev, { role: 'model', text: errorMsg }]);
            toast.error(error.message || "Failed to get response. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex items-center gap-3 mb-6 shrink-0">
                <div>
                    <h1 className="text-3xl font-bold">Socratic Coach</h1>
                    <p className="text-muted-foreground">Learn by answering questions, not just asking them.</p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-card border border-border rounded-xl p-4 space-y-4 mb-4 shadow-inner">
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={cn(
                            "flex gap-3 max-w-[85%]",
                            msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                        )}
                    >
                        <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                            msg.role === 'user' ? "bg-violet-600 text-white" : "bg-violet-500/10 text-violet-500"
                        )}>
                            {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                        </div>

                        <div className={cn(
                            "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                            msg.role === 'user'
                                ? "bg-violet-600 text-white rounded-tr-none"
                                : "bg-muted/50 text-foreground rounded-tl-none"
                        )}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex gap-3 mr-auto">
                        <div className="w-8 h-8 rounded-full bg-violet-500/10 text-violet-500 flex items-center justify-center shrink-0">
                            <Bot className="w-5 h-5" />
                        </div>
                        <div className="bg-muted/50 p-4 rounded-2xl rounded-tl-none flex items-center">
                            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="relative shrink-0">
                <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                    placeholder="Type your answer..."
                    className="w-full bg-card border border-border rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none min-h-[60px] max-h-[120px]"
                    rows={1}
                />
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="absolute right-3 bottom-3 p-2 bg-violet-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <Send className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
